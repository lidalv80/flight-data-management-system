import registryPayload from './data/engineRegistry.json'

/** @typedef {import('./types.js').RegistryEntry} RegistryEntry */

export function getEngineRegistryPayload() {
  return registryPayload
}

/**
 * @param {string} businessId
 * @returns {RegistryEntry | null}
 */
export function getRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  const hit = registryPayload.entries.find((e) => e.businessId === id)
  return hit ?? null
}

export function listEngineBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
