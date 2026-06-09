import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLog } from '../context/LogContext'
import { BUSINESS_MODULES, PERSONAL_PATH } from '../constants/modules'
import { accountRoleDisplayName } from '../constants/userRoles'
import './Layout.css'

const ICONS = {
  'flight-dynamics': '✈️',
  'data-acquisition': '📥',
  'data-parsing': '🔧',
  'data-visualization': '📊',
}

function resolvePageAction(pathname) {
  if (pathname.startsWith('/data-acquisition/upload')) return '访问DMC数据源接入（上传）'
  if (pathname.startsWith('/data-acquisition/detail')) return '访问DMC数据源接入（详情）'
  if (pathname.startsWith('/data-acquisition')) return '访问DMC数据源接入'
  if (pathname.startsWith('/data-parsing/parameters')) return '访问译码库管理（参数）'
  if (pathname.startsWith('/data-parsing')) return '访问译码库管理'
  if (pathname === '/flight-dynamics') return '访问航班动态'
  if (pathname === '/data-visualization') return '访问数据可视化'
  if (pathname === PERSONAL_PATH || pathname.startsWith(`${PERSONAL_PATH}/`)) return '访问个人中心'
  return ''
}

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, canAccessModule, logout } = useAuth()
  const { addUserOpLog } = useLog()

  const navItems = useMemo(() => {
    const business = BUSINESS_MODULES.filter((m) => user?.role === 'admin' || canAccessModule(m.id)).map((m) => ({
      path: m.path,
      label: m.label,
      icon: ICONS[m.id] || '•',
      moduleId: m.id,
    }))
    return [...business, { path: PERSONAL_PATH, label: '个人中心', icon: '👤', moduleId: null }]
  }, [user, canAccessModule])

  useEffect(() => {
    const action = resolvePageAction(location.pathname)
    if (action && user) {
      addUserOpLog(user.name, action, location.pathname)
    }
  }, [location.pathname, user, addUserOpLog])

  const currentPageLabel = navItems.find((item) => location.pathname === item.path)?.label
    ?? (location.pathname.startsWith('/data-acquisition')
      ? 'DMC数据源接入'
      : location.pathname.startsWith('/data-parsing')
        ? '译码库管理'
        : '')

  const roleLabel = user ? accountRoleDisplayName(user.role) : ''

  const handleLogout = () => {
    if (user) addUserOpLog(user.name, '退出登录', '')
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>DMC数据源处理系统</h1>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main-wrapper">
        <header className="main-header">
          <h2 className="header-page-title">{currentPageLabel}</h2>
          <div className="header-spacer" />
          <div className="header-actions">
            <button
              type="button"
              className="user-info"
              onClick={() => navigate(PERSONAL_PATH)}
              title="进入个人中心"
            >
              <span className="user-avatar">👤</span>
              <span className="user-name">{user?.name}</span>
              <span className="user-role">{roleLabel}</span>
            </button>
            <button type="button" className="header-logout-btn" onClick={handleLogout}>
              退出
            </button>
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
