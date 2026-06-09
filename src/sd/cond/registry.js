import registryPayload from './data/condRegistry.json'

export function getCondRegistryPayload() {
  return registryPayload
}

export function getCondRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}

export function listCondBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
