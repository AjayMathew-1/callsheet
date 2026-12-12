/**
 * Creates a unique ID. `crypto.randomUUID` only exists in secure contexts
 * (https / localhost), so fall back for e.g. http://192.168.x.x on a phone.
 */
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
