/** 可配置的业务模块（个人中心始终可访问，用于资料与日志） */
export const BUSINESS_MODULES = [
  { id: 'flight-dynamics', path: '/flight-dynamics', label: '航班动态' },
  { id: 'data-acquisition', path: '/data-acquisition', label: 'DMC数据源接入' },
  { id: 'data-visualization', path: '/data-visualization', label: '数据可视化' },
  { id: 'data-parsing', path: '/data-parsing', label: '译码库管理' },
]

export const PERSONAL_PATH = '/personal-center'

export function pathnameToModuleId(pathname) {
  if (!pathname) return null
  if (pathname === PERSONAL_PATH || pathname.startsWith(`${PERSONAL_PATH}/`)) return null
  if (pathname.startsWith('/data-acquisition')) return 'data-acquisition'
  if (pathname.startsWith('/data-parsing')) return 'data-parsing'
  const hit = BUSINESS_MODULES.find((m) => m.path === pathname)
  return hit ? hit.id : null
}

export function getFirstAllowedPath(moduleIds) {
  const set = new Set(moduleIds || [])
  for (const m of BUSINESS_MODULES) {
    if (set.has(m.id)) return m.path
  }
  return PERSONAL_PATH
}
