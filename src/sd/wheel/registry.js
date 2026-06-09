import registryPayload from './data/wheelRegistry.json'

export function getWheelRegistryPayload() {
  return registryPayload
}

export function getWheelRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}

export function listWheelBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
