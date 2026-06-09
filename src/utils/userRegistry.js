import { BUSINESS_MODULES } from '../constants/modules'

const STORAGE_KEY = 'flight_users_registry'

/** 演示账号：系统管理员 + 业务用户（业务用户默认开放全部业务模块，可在个人中心中调整） */
export function buildDefaultRegistry() {
  const allBusiness = BUSINESS_MODULES.map((m) => m.id)
  return {
    users: [
      {
        id: 'u_admin',
        username: 'admin01',
        password: 'Admin1234',
        displayName: '系统管理员',
        role: 'admin',
        moduleIds: [...allBusiness],
        userRoleIds: [],
      },
      {
        id: 'u_user',
        username: 'user01',
        password: 'User12345',
        displayName: '演示业务用户',
        role: 'user',
        moduleIds: [...allBusiness],
        userRoleIds: ['data_engineer', 'dispatch_analysis'],
      },
    ],
  }
}

export function loadUserRegistry() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveUserRegistry(registry) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registry))
}

export function ensureUserRegistry() {
  let reg = loadUserRegistry()
  if (!reg?.users?.length) {
    reg = buildDefaultRegistry()
    saveUserRegistry(reg)
    return reg
  }

  // 迁移：旧演示账号（admin/user）不满足新登录格式校验时，自动升级为新默认账号
  // 仅对默认 ID(u_admin/u_user) 且旧用户名精确匹配的记录生效，避免覆盖用户自行维护的账号数据。
  let changed = false
  const users = Array.isArray(reg.users) ? [...reg.users] : []
  const idxAdmin = users.findIndex((u) => u?.id === 'u_admin' && u?.username === 'admin')
  if (idxAdmin >= 0) {
    users[idxAdmin] = { ...users[idxAdmin], username: 'admin01', password: 'Admin1234' }
    changed = true
  }
  const idxUser = users.findIndex((u) => u?.id === 'u_user' && u?.username === 'user')
  if (idxUser >= 0) {
    users[idxUser] = { ...users[idxUser], username: 'user01', password: 'User12345' }
    changed = true
  }
  if (changed) {
    reg = { ...reg, users }
    saveUserRegistry(reg)
  }
  return reg
}
