import registryPayload from './data/elecRegistry.json'

export function getElecRegistryPayload() {
  return registryPayload
}

export function getElecRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}

export function listElecBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
