import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { BUSINESS_MODULES } from '../constants/modules'
import { USER_ROLE_IDS } from '../constants/userRoles'
import { ensureUserRegistry, loadUserRegistry, saveUserRegistry, buildDefaultRegistry } from '../utils/userRegistry'

const AuthContext = createContext(null)

const USER_SESSION_KEY = 'flight_user'

const USERNAME_RULE = {
  min: 4,
  max: 20,
  pattern: /^[A-Za-z][A-Za-z0-9_]{3,19}$/,
  message: '用户名格式不正确（4～20 位，字母开头，仅字母/数字/下划线）',
}

const PASSWORD_RULE = {
  min: 8,
  max: 20,
  pattern: /^(?=.*[A-Za-z])(?=.*\d).{8,20}$/,
  message: '密码格式不正确（8～20 位，至少包含字母和数字）',
}

function toSessionUser(record) {
  return {
    id: record.id,
    name: record.displayName || record.username,
    username: record.username,
    role: record.role,
    moduleIds: record.role === 'admin' ? BUSINESS_MODULES.map((m) => m.id) : [...(record.moduleIds || [])],
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_SESSION_KEY)
      if (!saved) return null
      const u = JSON.parse(saved)
      if (!u?.username || !Array.isArray(u.moduleIds)) {
        localStorage.removeItem(USER_SESSION_KEY)
        return null
      }
      return u
    } catch {
      return null
    }
  })

  const isAdmin = useCallback((u = user) => u && u.role === 'admin', [user])

  const canAccessModule = useCallback(
    (moduleId) => {
      if (!user || !moduleId) return true
      if (user.role === 'admin') return true
      return (user.moduleIds || []).includes(moduleId)
    },
    [user],
  )

  const login = useCallback((username, password) => {
    ensureUserRegistry()
    const reg = loadUserRegistry()
    const name = String(username || '').trim()
    const pwd = String(password || '').trim()
    const users = Array.isArray(reg?.users) ? reg.users : []

    // 兼容历史/演示数据：可能存在前后空格、甚至重复 username 的记录
    // 优先用“用户名+密码”同时匹配，避免误取到同名但密码已改的旧记录
    const record =
      users.find((u) => String(u?.username || '').trim() === name && String(u?.password || '').trim() === pwd) ||
      users.find((u) => String(u?.username || '').trim() === name)

    if (!record || String(record.password || '').trim() !== pwd) {
      return { ok: false, message: '用户名或密码错误' }
    }
    const session = toSessionUser(record)
    setUser(session)
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(session))
    return { ok: true, user: session }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(USER_SESSION_KEY)
  }, [])

  const refreshSessionFromRegistry = useCallback(() => {
    setUser((prev) => {
      if (!prev?.id) return prev
      const reg = loadUserRegistry()
      const record = reg?.users?.find((u) => u.id === prev.id)
      if (!record) return prev
      const session = toSessionUser(record)
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(session))
      return session
    })
  }, [])

  const listUsers = useCallback(() => {
    const reg = ensureUserRegistry()
    return reg.users.map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      role: u.role,
      moduleIds: u.role === 'admin' ? BUSINESS_MODULES.map((m) => m.id) : [...(u.moduleIds || [])],
      userRoleIds: [...(u.userRoleIds || [])],
    }))
  }, [])

  const updateUserModules = useCallback(
    (targetUserId, moduleIds) => {
      if (!isAdmin()) return { ok: false, message: '无权限' }
      const reg = loadUserRegistry()
      const idx = reg.users.findIndex((u) => u.id === targetUserId)
      if (idx < 0) return { ok: false, message: '用户不存在' }
      if (reg.users[idx].role === 'admin') {
        return { ok: false, message: '不能修改系统管理员的功能权限' }
      }
      const allowed = new Set(BUSINESS_MODULES.map((m) => m.id))
      const nextIds = (moduleIds || []).filter((id) => allowed.has(id))
      reg.users[idx] = { ...reg.users[idx], moduleIds: nextIds }
      saveUserRegistry(reg)
      if (typeof targetUserId === 'string') {
        setUser((prev) => {
          if (!prev || prev.id !== targetUserId) return prev
          const next = toSessionUser(reg.users[idx])
          localStorage.setItem(USER_SESSION_KEY, JSON.stringify(next))
          return next
        })
      }
      return { ok: true }
    },
    [isAdmin],
  )

  const deleteUser = useCallback(
    (targetUserId) => {
      if (!isAdmin()) return { ok: false, message: '无权限' }
      if (!targetUserId) return { ok: false, message: '用户不存在' }
      const reg = loadUserRegistry()
      const idx = reg.users.findIndex((u) => u.id === targetUserId)
      if (idx < 0) return { ok: false, message: '用户不存在' }
      if (reg.users[idx].role === 'admin') return { ok: false, message: '不能删除系统管理员' }
      reg.users.splice(idx, 1)
      saveUserRegistry(reg)
      return { ok: true }
    },
    [isAdmin],
  )

  const addUser = useCallback(
    (payload) => {
      if (!isAdmin()) return { ok: false, message: '无权限' }
      const { username, password, displayName, moduleIds, userRoleIds } = payload
      const un = String(username || '').trim()
      const pw = String(password || '').trim()
      if (!un || !pw) return { ok: false, message: '请填写用户名和密码' }
      if (!USERNAME_RULE.pattern.test(un)) return { ok: false, message: USERNAME_RULE.message }
      if (!PASSWORD_RULE.pattern.test(pw)) return { ok: false, message: PASSWORD_RULE.message }
      const reg = ensureUserRegistry()
      const usernameTaken = reg.users.some((u) => String(u?.username || '').trim() === un)
      if (usernameTaken) {
        return { ok: false, message: `用户名「${un}」已在系统中存在，不能与已有账号重复，请更换后重试` }
      }
      const allowed = new Set(BUSINESS_MODULES.map((m) => m.id))
      const ids = (moduleIds || []).filter((id) => allowed.has(id))
      if (ids.length === 0) return { ok: false, message: '请至少勾选一项用户访问权限' }
      const roleIds = (userRoleIds || []).filter((id) => USER_ROLE_IDS.has(id))
      if (roleIds.length !== 1) return { ok: false, message: '请选择一个用户角色' }
      reg.users.push({
        id: `u_${Date.now()}`,
        username: un,
        password: pw,
        displayName: displayName?.trim() || un,
        role: 'user',
        moduleIds: ids,
        userRoleIds: roleIds,
      })
      saveUserRegistry(reg)
      return { ok: true }
    },
    [isAdmin],
  )

  const getAccessibleModuleLabels = useMemo(() => {
    if (!user) return []
    const set = new Set(user.role === 'admin' ? BUSINESS_MODULES.map((m) => m.id) : user.moduleIds || [])
    return BUSINESS_MODULES.filter((m) => set.has(m.id)).map((m) => m.label)
  }, [user])

  const resetDemoUsers = useCallback(() => {
    if (!isAdmin()) return { ok: false, message: '无权限' }
    const fresh = buildDefaultRegistry()
    saveUserRegistry(fresh)
    refreshSessionFromRegistry()
    return { ok: true }
  }, [isAdmin, refreshSessionFromRegistry])

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isAdmin: () => isAdmin(),
      canAccessModule,
      listUsers,
      updateUserModules,
      deleteUser,
      addUser,
      getAccessibleModuleLabels,
      resetDemoUsers,
      refreshSessionFromRegistry,
    }),
    [
      user,
      login,
      logout,
      isAdmin,
      canAccessModule,
      listUsers,
      updateUserModules,
      deleteUser,
      addUser,
      getAccessibleModuleLabels,
      resetDemoUsers,
      refreshSessionFromRegistry,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
