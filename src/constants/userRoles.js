/**
 * 干系人角色（与需求文档「干系人与角色」一致）。
 * 存于用户档案 userRoleIds；系统管理员由账号 role=admin 体现，不在此多选。
 */
export const USER_ROLE_OPTIONS = [
  { id: 'data_engineer', label: '数据工程师' },
  { id: 'dispatch_analysis', label: '签派/分析用户' },
  { id: 'om', label: '运维人员' },
]

/** 历史 id → 现用展示名（兼容本地已存数据） */
const LEGACY_USER_ROLE_LABELS = {
  analyst: '数据工程师',
  dispatcher: '签派/分析用户',
  operator: '运维人员',
  viewer: '签派/分析用户',
}

export const USER_ROLE_IDS = new Set(USER_ROLE_OPTIONS.map((r) => r.id))

const roleLabelById = new Map(USER_ROLE_OPTIONS.map((r) => [r.id, r.label]))

export function labelForUserRoleId(id) {
  if (roleLabelById.has(id)) return roleLabelById.get(id)
  return LEGACY_USER_ROLE_LABELS[id] || id
}

export function labelsForUserRoleIds(ids) {
  if (!ids?.length) return '—'
  return ids.map((id) => labelForUserRoleId(id)).join('、')
}

/** 账号类型在界面上的名称（与干系人表对应） */
export function accountRoleDisplayName(role) {
  if (role === 'admin') return '系统管理员'
  if (role === 'user') return '业务用户'
  return String(role || '—')
}
