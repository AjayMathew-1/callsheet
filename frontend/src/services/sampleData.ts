import type { CallSheet } from '../types/callSheet'
import { createId } from '../utils/id'

/** What a first-time visitor starts with: nothing filled in. */
export function createEmptyCallSheet(): CallSheet {
  return {
    id: createId(),
    shootDetails: { date: '', location: '', generalCallTime: '' },
    scenes: [],
    cast: [],
    updatedAt: new Date().toISOString(),
  }
}

/** Optional demo call sheet the user can load. Scenes and cast are flagged `isSample`. */
export function createSampleCallSheet(): CallSheet {
  const scene = (sceneNumber: string, description: string, shootingTime: string) => ({
    id: createId(),
    sceneNumber,
    description,
    shootingTime,
    isSample: true,
  })
  const actor = (name: string, character: string, callTime: string) => ({
    id: createId(),
    name,
    character,
    callTime,
    isSample: true,
  })

  return {
    id: createId(),
    shootDetails: {
      date: '2026-12-20',
      location: 'Bangalore Film City',
      generalCallTime: '07:00',
    },
    scenes: [
      scene('1', 'Hero introduction', '07:30'),
      scene('2', 'Family conversation', '09:00'),
      scene('3', 'Action sequence', '11:30'),
      scene('4', 'Final confrontation', '14:00'),
    ],
    cast: [
      actor('Ajay Mathew', 'Hero', '06:30'),
      actor('Anu Varghese', 'Heroine', '07:00'),
      actor('Rahul Dev', 'Villain', '08:00'),
      actor('David Paul', 'Father', '09:00'),
    ],
    updatedAt: new Date().toISOString(),
  }
}
