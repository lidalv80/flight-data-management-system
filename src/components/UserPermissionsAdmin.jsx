import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLog } from '../context/LogContext'
import { BUSINESS_MODULES } from '../constants/modules'
import { USER_ROLE_OPTIONS, labelsForUserRoleIds, accountRoleDisplayName } from '../constants/userRoles'
import './UserPermissionsAdmin.css'

const USERNAME_HINT = '用户名要求：4～20 位，字母开头，仅字母/数字/下划线'
const PASSWORD_HINT = '密码要求：8～20 位，至少包含字母和数字'

export default function UserPermissionsAdmin() {
  const { user, listUsers, updateUserModules, deleteUser, addUser, resetDemoUsers, isAdmin } = useAuth()
  const { addUserOpLog, addSystemLog } = useLog()
  const [rows, setRows] = useState(() => listUsers())
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    displayName: '',
    moduleIds: [],
    userRoleIds: [],
  })
  const [msg, setMsg] = useState('')

  const reload = () => setRows(listUsers())

  const toggleModule = (userId, moduleId, checked, isTargetAdmin) => {
    if (isTargetAdmin) return
    const row = rows.find((r) => r.id === userId)
    if (!row) return
    const set = new Set(row.moduleIds)
    if (checked) set.add(moduleId)
    else set.delete(moduleId)
    const nextIds = BUSINESS_MODULES.map((m) => m.id).filter((id) => set.has(id))
    const res = updateUserModules(userId, nextIds)
    if (!res.ok) setMsg(res.message)
    else setMsg('已保存')
    reload()
  }

  const handleDeleteUser = (userRow) => {
    if (!userRow?.id) return
    if (userRow.role === 'admin') {
      setMsg('不能删除系统管理员')
      addSystemLog('exception', `尝试删除系统管理员被拦截：${userRow.username || userRow.id}`)
      return
    }
    const name = userRow.displayName || userRow.username
    if (!window.confirm(`确定删除用户「${name}」吗？`)) return
    setMsg('')
    const res = deleteUser(userRow.id)
    setMsg(res.ok ? '用户已删除' : res.message)
    if (res.ok) {
      if (user?.name) addUserOpLog(user.name, '删除用户', `${name}`)
    } else {
      addSystemLog('exception', `删除用户失败：${name}；${res.message || 'unknown'}`)
    }
    if (res.ok) reload()
  }

  const canAddUser =
    String(newUser.username || '').trim() &&
    String(newUser.password || '').trim() &&
    newUser.moduleIds.length > 0 &&
    newUser.userRoleIds.length === 1

  const handleAddUser = (e) => {
    e.preventDefault()
    setMsg('')
    if (!canAddUser) {
      setMsg('请至少勾选一项用户访问权限与一项用户角色后再添加')
      return
    }
    const trimmedUsername = String(newUser.username || '').trim()
    if (rows.some((r) => String(r.username || '').trim() === trimmedUsername)) {
      setMsg(`用户名「${trimmedUsername}」已在用户列表中存在，不能与已有账号重复，请更换后重试`)
      return
    }
    const res = addUser({
      username: newUser.username,
      password: newUser.password,
      displayName: newUser.displayName,
      moduleIds: newUser.moduleIds,
      userRoleIds: newUser.userRoleIds,
    })
    setMsg(res.ok ? '用户已添加' : res.message)
    if (res.ok) {
      setNewUser({ username: '', password: '', displayName: '', moduleIds: [], userRoleIds: [] })
      reload()
    }
  }

  const toggleNewModule = (moduleId, checked) => {
    setNewUser((prev) => {
      const s = new Set(prev.moduleIds)
      if (checked) s.add(moduleId)
      else s.delete(moduleId)
      return { ...prev, moduleIds: BUSINESS_MODULES.map((m) => m.id).filter((id) => s.has(id)) }
    })
  }

  const toggleNewUserRole = (roleId, checked) => {
    setNewUser((prev) => {
      return {
        ...prev,
        userRoleIds: checked ? [roleId] : [],
      }
    })
  }

  const adminRows = useMemo(() => rows.filter((r) => r.role === 'admin'), [rows])
  const normalRows = useMemo(() => rows.filter((r) => r.role !== 'admin'), [rows])

  if (!isAdmin()) return null

  return (
    <section className="upa-section">
      <h3 className="upa-title">用户与功能权限</h3>
      {msg && <div className="upa-msg">{msg}</div>}

      <div className="upa-table-wrap">
        <table className="upa-table">
          <thead>
            <tr>
              <th>用户名</th>
              <th>显示名</th>
              <th>角色</th>
              {BUSINESS_MODULES.map((m) => (
                <th key={m.id}>{m.label}</th>
              ))}
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {[...adminRows, ...normalRows].map((r) => (
              <tr key={r.id}>
                <td>{r.username}</td>
                <td>{r.displayName}</td>
                <td className="upa-role-tags">
                  {r.role === 'admin' ? accountRoleDisplayName(r.role) : labelsForUserRoleIds(r.userRoleIds)}
                </td>
                {BUSINESS_MODULES.map((m) => {
                  const checked = r.moduleIds.includes(m.id)
                  const disabled = r.role === 'admin'
                  return (
                    <td key={m.id}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={(e) => toggleModule(r.id, m.id, e.target.checked, r.role === 'admin')}
                      />
                    </td>
                  )
                })}
                <td>
                  {r.role === 'admin' ? (
                    <span style={{ color: '#8c8c8c' }}>—</span>
                  ) : (
                    <button
                      type="button"
                      className="upa-btn-secondary upa-btn-danger"
                      onClick={() => handleDeleteUser(r)}
                    >
                      删除
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="upa-add-form" onSubmit={handleAddUser}>
        <h4 className="upa-subtitle">添加业务用户</h4>
        <div className="upa-add-row">
          <div className="upa-add-field">
            <input
              placeholder="登录用户名"
              value={newUser.username}
              onChange={(e) => setNewUser((p) => ({ ...p, username: e.target.value }))}
              minLength={4}
              maxLength={20}
              pattern="[A-Za-z][A-Za-z0-9_]{3,19}"
              title={USERNAME_HINT}
            />
            <div className="upa-field-hint">{USERNAME_HINT}</div>
          </div>
          <div className="upa-add-field">
            <input
              type="password"
              placeholder="密码"
              value={newUser.password}
              onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
              minLength={8}
              maxLength={20}
              title={PASSWORD_HINT}
            />
            <div className="upa-field-hint">{PASSWORD_HINT}</div>
          </div>
          <input
            placeholder="显示名称"
            value={newUser.displayName}
            onChange={(e) => setNewUser((p) => ({ ...p, displayName: e.target.value }))}
          />
        </div>
        <div className="upa-add-group">
          <h5 className="upa-add-group-title">用户访问权限</h5>
          <div className="upa-add-modules">
            {BUSINESS_MODULES.map((m) => (
              <label key={m.id} className="upa-mod-label">
                <input
                  type="checkbox"
                  checked={newUser.moduleIds.includes(m.id)}
                  onChange={(e) => toggleNewModule(m.id, e.target.checked)}
                />
                {m.label}
              </label>
            ))}
          </div>
        </div>
        <div className="upa-add-group">
          <h5 className="upa-add-group-title">用户角色</h5>
          <div className="upa-add-modules">
            {USER_ROLE_OPTIONS.map((r) => (
              <label key={r.id} className="upa-mod-label">
                <input
                  type="radio"
                  name="upa_new_user_role"
                  checked={newUser.userRoleIds.includes(r.id)}
                  onChange={(e) => toggleNewUserRole(r.id, e.target.checked)}
                />
                {r.label}
              </label>
            ))}
          </div>
        </div>
        <button type="submit" className="upa-btn" disabled={!canAddUser}>
          添加用户
        </button>
      </form>

      <div className="upa-reset">
        <button
          type="button"
          className="upa-btn-secondary"
          onClick={() => {
            const r = resetDemoUsers()
            setMsg(r.ok ? '已恢复默认演示账号与权限' : r.message)
            reload()
          }}
        >
          恢复默认演示账号
        </button>
      </div>
    </section>
  )
}
