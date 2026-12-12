import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { CORRUPT_BACKUP_KEY, STORAGE_KEY } from './services/callSheetStorage'
import { getTodayDateString } from './utils/dateUtils'

let user: UserEvent

beforeEach(() => {
  user = userEvent.setup()
})

// ---------- helpers -------------------------------------------------------

const preview = () => screen.getByRole('article', { name: 'Daily call sheet' })

function tableByHeader(header: string): HTMLElement {
  const table = within(preview()).getByRole('columnheader', { name: header }).closest('table')
  if (!table) throw new Error(`No preview table with a "${header}" column`)
  return table
}

function rowsOf(table: HTMLElement): string[][] {
  return within(table)
    .getAllByRole('row')
    .slice(1) // header row
    .map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent ?? ''))
}

const sceneRows = () => rowsOf(tableByHeader('Description'))
const castRows = () => rowsOf(tableByHeader('Cast'))

function setTime(input: HTMLElement, value: string) {
  fireEvent.change(input, { target: { value } })
}

async function addScene(number: string, description: string, time: string) {
  await user.click(screen.getByRole('button', { name: /add scene/i }))
  const dialog = await screen.findByRole('dialog', { name: 'Add scene' })
  await user.type(within(dialog).getByLabelText(/scene number/i), number)
  await user.type(within(dialog).getByLabelText(/description/i), description)
  setTime(within(dialog).getByLabelText(/shooting time/i), time)
  await user.click(within(dialog).getByRole('button', { name: 'Add scene' }))
  await waitFor(() => expect(dialog).not.toHaveAttribute('open'))
}

async function addCast(name: string, character: string, time: string) {
  await user.click(screen.getByRole('button', { name: /add cast/i }))
  const dialog = await screen.findByRole('dialog', { name: 'Add cast member' })
  await user.type(within(dialog).getByLabelText(/actor name/i), name)
  await user.type(within(dialog).getByLabelText(/character/i), character)
  setTime(within(dialog).getByLabelText(/^call time/i), time)
  await user.click(within(dialog).getByRole('button', { name: 'Add cast member' }))
  await waitFor(() => expect(dialog).not.toHaveAttribute('open'))
}

async function fillShootDay(date: string, location: string, callTime: string) {
  setTime(screen.getByLabelText(/shoot date/i), date)
  await user.type(screen.getByLabelText(/shoot location/i), location)
  setTime(screen.getByLabelText(/general call time/i), callTime)
}

// ---------- tests ---------------------------------------------------------

describe('empty state', () => {
  it('starts blank, with helpful empty states in the editors and the preview', () => {
    render(<App />)

    expect(screen.getByLabelText(/shoot date/i)).toHaveValue('')
    expect(screen.getByLabelText(/shoot location/i)).toHaveValue('')
    expect(screen.getByLabelText(/shoot location/i)).toHaveAttribute(
      'placeholder',
      'e.g. Bangalore Film City',
    )
    expect(screen.getByLabelText(/general call time/i)).toHaveValue('')

    expect(screen.getByText('No scenes yet')).toBeInTheDocument()
    expect(screen.getByText('No cast members yet')).toBeInTheDocument()
    expect(within(preview()).getByText('SHOOT DAY 01')).toBeInTheDocument()
    expect(within(preview()).getByText('No scenes added yet.')).toBeInTheDocument()
    expect(within(preview()).getByText('No cast added yet.')).toBeInTheDocument()
    expect(within(preview()).getAllByText('Not set')).toHaveLength(3)
  })
})

describe('shoot details → preview → persistence', () => {
  it('shows entered details in the preview and restores them after a refresh', async () => {
    const { unmount } = render(<App />)
    await fillShootDay('2026-12-20', 'Bangalore Film City', '07:00')

    expect(within(preview()).getByText('Sunday, 20 December 2026')).toBeInTheDocument()
    expect(within(preview()).getByText('Bangalore Film City')).toBeInTheDocument()
    expect(within(preview()).getByText('07:00 AM')).toBeInTheDocument()
    expect(within(preview()).getByText('All Crew')).toBeInTheDocument()

    unmount()
    render(<App />)

    expect(screen.getByLabelText(/shoot date/i)).toHaveValue('2026-12-20')
    expect(screen.getByLabelText(/shoot location/i)).toHaveValue('Bangalore Film City')
    expect(screen.getByLabelText(/general call time/i)).toHaveValue('07:00')
    expect(within(preview()).getByText('Sunday, 20 December 2026')).toBeInTheDocument()
  })

  it('blocks past dates on the date picker and flags manually entered past dates, while accepting future dates with minute precision', async () => {
    render(<App />)
    const dateInput = screen.getByLabelText(/shoot date/i)
    expect(dateInput).toHaveAttribute('min', getTodayDateString())

    setTime(dateInput, '1999-01-31')
    expect(screen.getByText('Shoot date cannot be in the past.')).toBeInTheDocument()
    expect(dateInput).toHaveAttribute('aria-invalid', 'true')

    await fillShootDay('2099-12-20', 'Archive Lot', '06:01')
    expect(within(preview()).getByText('Sunday, 20 December 2099')).toBeInTheDocument()
    expect(within(preview()).getByText('06:01 AM')).toBeInTheDocument()
    expect(screen.queryByText(/cannot be in the past/i)).not.toBeInTheDocument()
  })

  it('shows a specific message next to an empty required field after it is left', async () => {
    render(<App />)
    const location = screen.getByLabelText(/shoot location/i)
    await user.click(location)
    await user.tab()

    expect(screen.getByText('Shoot location is required.')).toBeInTheDocument()
    expect(location).toHaveAttribute('aria-invalid', 'true')
  })

  it('normalises extra whitespace in shoot location when leaving the field', async () => {
    render(<App />)
    const location = screen.getByLabelText(/shoot location/i)
    await user.type(location, '  Bangalore   Film  City  ')
    await user.tab()

    expect(location).toHaveValue('Bangalore Film City')
    expect(within(preview()).getByText('Bangalore Film City')).toBeInTheDocument()
  })

  it('Save Call Sheet reveals missing shoot-day fields and focuses the first invalid field, then confirms when valid', async () => {
    render(<App />)
    await user.click(screen.getByRole('button', { name: /save call sheet/i }))

    expect(screen.getByText('Shoot date is required.')).toBeInTheDocument()
    expect(screen.getByText('Shoot location is required.')).toBeInTheDocument()
    expect(screen.getByText('General call time is required.')).toBeInTheDocument()
    expect(screen.getByLabelText(/shoot date/i)).toHaveFocus()

    await fillShootDay('2099-12-20', 'Bangalore Film City', '07:00')
    await user.click(screen.getByRole('button', { name: /save call sheet/i }))

    expect(screen.getByRole('button', { name: /call sheet saved/i })).toBeInTheDocument()
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain('Bangalore Film City')
  })
})

describe('scenes', () => {
  it('lists scenes in time order in both the editor and the preview', async () => {
    render(<App />)
    await addScene('3', 'Action sequence', '11:30')
    await addScene('1', 'Hero introduction', '07:30')
    await addScene('2A', 'Family conversation', '09:47')

    expect(sceneRows()).toEqual([
      ['01', 'Hero introduction', '07:30 AM'],
      ['2A', 'Family conversation', '09:47 AM'],
      ['03', 'Action sequence', '11:30 AM'],
    ])

    const items = within(screen.getByRole('region', { name: 'Scenes' })).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('Hero introduction')
    expect(items[2]).toHaveTextContent('Action sequence')
  })

  it('edits the right scene and the preview reorders immediately', async () => {
    render(<App />)
    await addScene('1', 'Hero introduction', '07:30')
    await addScene('2', 'Family conversation', '09:00')

    await user.click(screen.getByRole('button', { name: 'Edit scene 1' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit scene' })
    const description = within(dialog).getByLabelText(/description/i)
    expect(description).toHaveValue('Hero introduction')
    await user.clear(description)
    await user.type(description, 'Hero entrance')
    setTime(within(dialog).getByLabelText(/shooting time/i), '10:15')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(sceneRows()).toEqual([
      ['02', 'Family conversation', '09:00 AM'],
      ['01', 'Hero entrance', '10:15 AM'],
    ])
  })

  it('cancelling an edit changes nothing', async () => {
    render(<App />)
    await addScene('1', 'Hero introduction', '07:30')

    await user.click(screen.getByRole('button', { name: 'Edit scene 1' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit scene' })
    await user.type(within(dialog).getByLabelText(/description/i), ' CHANGED')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'))

    expect(sceneRows()).toEqual([['01', 'Hero introduction', '07:30 AM']])

    await user.click(screen.getByRole('button', { name: 'Edit scene 1' }))
    const reopened = await screen.findByRole('dialog', { name: 'Edit scene' })
    expect(within(reopened).getByLabelText(/description/i)).toHaveValue('Hero introduction')
  })

  it('asks before deleting; cancelling keeps the scene, confirming removes it for good', async () => {
    const { unmount } = render(<App />)
    await addScene('1', 'Hero introduction', '07:30')

    await user.click(screen.getByRole('button', { name: 'Delete scene 1' }))
    let confirm = await screen.findByRole('dialog', { name: 'Delete scene?' })
    await user.click(within(confirm).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(confirm).not.toHaveAttribute('open'))
    expect(sceneRows()).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Delete scene 1' }))
    confirm = await screen.findByRole('dialog', { name: 'Delete scene?' })
    await user.click(within(confirm).getByRole('button', { name: 'Delete scene' }))
    await waitFor(() => expect(confirm).not.toHaveAttribute('open'))

    expect(within(preview()).getByText('No scenes added yet.')).toBeInTheDocument()
    expect(screen.getByText('No scenes yet')).toBeInTheDocument()

    unmount()
    render(<App />)
    expect(within(preview()).getByText('No scenes added yet.')).toBeInTheDocument()
  })

  it('shows field-level errors, focuses the first one, and blocks the save', async () => {
    render(<App />)
    await user.click(screen.getByRole('button', { name: /add scene/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Add scene' })

    expect(within(dialog).getByLabelText(/scene number/i)).toHaveFocus()

    await user.click(within(dialog).getByRole('button', { name: 'Add scene' }))

    expect(within(dialog).getByText('Scene number is required.')).toBeInTheDocument()
    expect(within(dialog).getByText('Description is required.')).toBeInTheDocument()
    expect(within(dialog).getByText('Shooting time is required.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText(/scene number/i)).toHaveFocus()
    expect(dialog).toHaveAttribute('open')
    expect(screen.getByText('No scenes yet')).toBeInTheDocument()
  })

  it('rejects a duplicate scene number (including 01 vs 1)', async () => {
    render(<App />)
    await addScene('1', 'Hero introduction', '07:30')

    await user.click(screen.getByRole('button', { name: /add scene/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Add scene' })
    await user.type(within(dialog).getByLabelText(/scene number/i), ' 01 ')
    await user.type(within(dialog).getByLabelText(/description/i), 'Another')
    setTime(within(dialog).getByLabelText(/shooting time/i), '08:00')
    await user.click(within(dialog).getByRole('button', { name: 'Add scene' }))

    expect(within(dialog).getByText('Scene 01 already exists.')).toBeInTheDocument()
    expect(sceneRows()).toHaveLength(1)
  })

  it('submits with the Enter key and stores normalised text', async () => {
    render(<App />)
    await user.click(screen.getByRole('button', { name: /add scene/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Add scene' })
    await user.type(within(dialog).getByLabelText(/scene number/i), '7')
    setTime(within(dialog).getByLabelText(/shooting time/i), '13:26')
    await user.type(within(dialog).getByLabelText(/description/i), '  Chase    scene  {Enter}')

    expect(sceneRows()).toEqual([['07', 'Chase scene', '01:26 PM']])
  })

  it('renders a maximum-length description in full', async () => {
    render(<App />)
    const long = 'W'.repeat(120)
    await user.click(screen.getByRole('button', { name: /add scene/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Add scene' })
    await user.type(within(dialog).getByLabelText(/scene number/i), '1')
    await user.click(within(dialog).getByLabelText(/description/i))
    await user.paste(long)
    setTime(within(dialog).getByLabelText(/shooting time/i), '07:30')
    await user.click(within(dialog).getByRole('button', { name: 'Add scene' }))

    expect(sceneRows()[0]?.[1]).toBe(long)
  })
})

describe('cast', () => {
  it('lists cast by call time with minute precision, in editor and preview', async () => {
    render(<App />)
    await addCast('David Paul', 'Father', '09:00')
    await addCast('Ajay Mathew', 'Hero', '06:30')
    await addCast('Rahul Dev', 'Villain', '06:31')

    expect(castRows()).toEqual([
      ['1', 'Ajay Mathew', 'Hero', '06:30 AM'],
      ['2', 'Rahul Dev', 'Villain', '06:31 AM'],
      ['3', 'David Paul', 'Father', '09:00 AM'],
    ])
  })

  it('edits and deletes cast, with the preview following and the result persisting', async () => {
    const { unmount } = render(<App />)
    await addCast('Ajay Mathew', 'Hero', '06:30')
    await addCast('Anu Varghese', 'Heroine', '07:00')

    await user.click(screen.getByRole('button', { name: 'Edit Ajay Mathew' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit cast member' })
    setTime(within(dialog).getByLabelText(/^call time/i), '08:45')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'))

    expect(castRows()).toEqual([
      ['1', 'Anu Varghese', 'Heroine', '07:00 AM'],
      ['2', 'Ajay Mathew', 'Hero', '08:45 AM'],
    ])

    await user.click(screen.getByRole('button', { name: 'Delete Anu Varghese' }))
    const confirm = await screen.findByRole('dialog', { name: 'Remove cast member?' })
    await user.click(within(confirm).getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(confirm).not.toHaveAttribute('open'))

    unmount()
    render(<App />)
    expect(castRows()).toEqual([['1', 'Ajay Mathew', 'Hero', '08:45 AM']])
  })

  it('validates names and call time, and rejects the same actor twice for one character', async () => {
    render(<App />)
    await addCast('Ajay Mathew', 'Hero', '06:30')

    await user.click(screen.getByRole('button', { name: /add cast/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Add cast member' })
    await user.click(within(dialog).getByRole('button', { name: 'Add cast member' }))
    expect(within(dialog).getByText('Actor name is required.')).toBeInTheDocument()
    expect(within(dialog).getByText('Character name is required.')).toBeInTheDocument()
    expect(within(dialog).getByText('Call time is required.')).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText(/actor name/i), 'ajay  mathew')
    await user.type(within(dialog).getByLabelText(/character/i), 'HERO')
    setTime(within(dialog).getByLabelText(/^call time/i), '07:00')
    expect(within(dialog).getByText('ajay mathew is already listed as HERO.')).toBeInTheDocument()
    expect(castRows()).toHaveLength(1)
  })
})

describe('sample data, history, and settings', () => {
  it('loads a labelled sample, shows it in order, and removes only sample entries', async () => {
    render(<App />)
    await user.click(screen.getByRole('button', { name: /load sample call sheet/i }))

    expect(within(preview()).getByText('Bangalore Film City')).toBeInTheDocument()
    expect(sceneRows().map((r) => r[1])).toEqual([
      'Hero introduction',
      'Family conversation',
      'Action sequence',
      'Final confrontation',
    ])
    expect(castRows().map((r) => r[1])).toEqual([
      'Ajay Mathew',
      'Anu Varghese',
      'Rahul Dev',
      'David Paul',
    ])
    expect(screen.getAllByText('Sample').length).toBeGreaterThan(0)

    await addScene('9', 'My own scene', '16:00')
    await user.click(screen.getByRole('button', { name: /remove sample entries/i }))

    expect(sceneRows()).toEqual([['09', 'My own scene', '04:00 PM']])
    expect(within(preview()).getByText('No cast added yet.')).toBeInTheDocument()
    expect(screen.queryByText('Sample')).not.toBeInTheDocument()
  })

  it('an edited sample entry becomes the user’s own', async () => {
    render(<App />)
    await user.click(screen.getByRole('button', { name: /load sample call sheet/i }))

    await user.click(screen.getByRole('button', { name: 'Edit scene 1' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit scene' })
    await user.type(within(dialog).getByLabelText(/description/i), ' (revised)')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'))

    await user.click(screen.getByRole('button', { name: /remove sample entries/i }))
    expect(sceneRows()).toEqual([['01', 'Hero introduction (revised)', '07:30 AM']])
  })

  it('archives the current sheet via + New Sheet and restores it from History', async () => {
    render(<App />)
    await fillShootDay('2099-12-20', 'Bangalore Film City', '05:00')

    await user.click(screen.getByRole('button', { name: /new sheet/i }))
    const confirm = await screen.findByRole('dialog', { name: /start a new call sheet/i })
    await user.click(within(confirm).getByRole('button', { name: /archive & start new/i }))
    await waitFor(() => expect(confirm).not.toHaveAttribute('open'))

    expect(screen.getByLabelText(/shoot location/i)).toHaveValue('')

    const desktopNav = screen.getByRole('navigation', { name: 'Main navigation' })
    await user.click(within(desktopNav).getByRole('button', { name: /history/i }))
    const historyDialog = await screen.findByRole('dialog', { name: 'Saved Call Sheets' })
    await user.click(within(historyDialog).getByRole('button', { name: /open/i }))

    expect(within(preview()).getByText('Bangalore Film City')).toBeInTheDocument()
  })

  it('updates the shoot day ribbon label via Settings', async () => {
    render(<App />)
    const desktopNav = screen.getByRole('navigation', { name: 'Main navigation' })
    await user.click(within(desktopNav).getByRole('button', { name: /settings/i }))

    const dialog = await screen.findByRole('dialog', { name: 'Call Sheet Settings' })
    const ribbonInput = within(dialog).getByLabelText(/shoot day ribbon label/i)
    await user.clear(ribbonInput)
    await user.type(ribbonInput, 'SHOOT DAY 04')
    await user.click(within(dialog).getByRole('button', { name: /save settings/i }))

    expect(within(preview()).getByText('SHOOT DAY 04')).toBeInTheDocument()
  })
})

describe('keyboard accessibility', () => {
  it('opens the add dialog from the keyboard and lands focus in the first field', async () => {
    render(<App />)
    screen.getByRole('button', { name: /add scene/i }).focus()
    await user.keyboard('{Enter}')

    const dialog = await screen.findByRole('dialog', { name: 'Add scene' })
    expect(within(dialog).getByLabelText(/scene number/i)).toHaveFocus()
  })

  it('puts focus on Cancel (the safe choice) when confirming a deletion', async () => {
    render(<App />)
    await addScene('1', 'Hero introduction', '07:30')
    await user.click(screen.getByRole('button', { name: 'Delete scene 1' }))

    const confirm = await screen.findByRole('dialog', { name: 'Delete scene?' })
    expect(within(confirm).getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('gives every icon-only button an accessible name', async () => {
    render(<App />)
    await addCast('Ajay Mathew', 'Hero', '06:30')
    expect(screen.getByRole('button', { name: 'Edit Ajay Mathew' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete Ajay Mathew' })).toBeInTheDocument()
  })
})

describe('storage problems', () => {
  it('survives corrupted saved data and keeps a backup of it', () => {
    window.localStorage.setItem(STORAGE_KEY, '{definitely not json')
    render(<App />)

    expect(screen.getByText('No scenes yet')).toBeInTheDocument()
    expect(window.localStorage.getItem(CORRUPT_BACKUP_KEY)).toBe('{definitely not json')
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
  })

  it('says "Saved" when persistence works', async () => {
    render(<App />)
    await user.type(screen.getByLabelText(/shoot location/i), 'Studio 4')

    expect(screen.getByRole('status')).toHaveTextContent('Saved')
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain('Studio 4')
  })

  it('does NOT say "Saved" when the browser refuses the write', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })
    render(<App />)
    await user.type(screen.getByLabelText(/shoot location/i), 'Studio 4')

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(/not saved/i)
    expect(status).not.toHaveTextContent(/^Saved$/)
    expect(within(preview()).getByText('Studio 4')).toBeInTheDocument()
  })
})

describe('printing', () => {
  it('Print / PDF calls window.print', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    render(<App />)
    await user.click(screen.getByRole('button', { name: /print \/ pdf/i }))
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('marks every editing control as non-printing and the call sheet as printable', () => {
    render(<App />)
    expect(screen.getByRole('banner')).toHaveClass('no-print')
    expect(screen.getByRole('complementary', { name: 'Workspace navigation' })).toHaveClass(
      'no-print',
    )
    expect(screen.getByRole('region', { name: 'Scenes' }).parentElement).toHaveClass('no-print')
    expect(screen.getByRole('region', { name: 'Cast' }).parentElement).toHaveClass('no-print')
    expect(preview().closest('.print-area')).not.toBeNull()
    expect(preview().closest('.no-print')).toBeNull()
  })
})
