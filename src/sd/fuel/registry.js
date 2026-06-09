import registryPayload from './data/fuelRegistry.json'

export function getFuelRegistryPayload() {
  return registryPayload
}

/**
 * @param {string} businessId
 * @returns {import('../engine/types.js').RegistryEntry | null}
 */
export function getFuelRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  const hit = registryPayload.entries.find((e) => e.businessId === id)
  return hit ?? null
}

export function listFuelBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
