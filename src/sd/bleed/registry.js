import registryPayload from './data/bleedRegistry.json'

export function getBleedRegistryPayload() {
  return registryPayload
}

export function getBleedRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}
