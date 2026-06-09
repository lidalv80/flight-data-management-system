import registryPayload from './data/hydRegistry.json'

export function getHydRegistryPayload() {
  return registryPayload
}

export function getHydRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}

export function listHydBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
