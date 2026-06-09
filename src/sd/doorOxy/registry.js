import registryPayload from './data/doorOxyRegistry.json'

export function getDoorOxyRegistryPayload() {
  return registryPayload
}

export function getDoorOxyRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}

export function listDoorOxyBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
