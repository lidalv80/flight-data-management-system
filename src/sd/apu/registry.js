import registryPayload from './data/apuRegistry.json'

export function getApuRegistryPayload() {
  return registryPayload
}

export function getApuRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}

export function listApuBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
