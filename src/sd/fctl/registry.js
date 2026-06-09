import registryPayload from './data/fctlRegistry.json'

export function getFctlRegistryPayload() {
  return registryPayload
}

export function getFctlRegistryEntryByBusinessId(businessId) {
  const id = String(businessId || '').toUpperCase()
  return registryPayload.entries.find((e) => e.businessId === id) ?? null
}

export function listFctlBusinessIds() {
  return registryPayload.entries.map((e) => e.businessId)
}
