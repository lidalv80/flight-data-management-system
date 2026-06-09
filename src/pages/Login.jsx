import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLog } from '../context/LogContext'
import { getFirstAllowedPath } from '../constants/modules'
import './Login.css'

const USERNAME_RULE = {
  min: 4,
  max: 20,
  // 字母开头，仅字母/数字/下划线，总长度 4～20
  pattern: /^[A-Za-z][A-Za-z0-9_]{3,19}$/,
  message: '用户名格式不正确（4～20 位，字母开头，仅字母/数字/下划线）',
}

const PASSWORD_RULE = {
  min: 8,
  max: 20,
  // 至少包含字母与数字，长度 8～20；允许特殊字符
  pattern: /^(?=.*[A-Za-z])(?=.*\d).{8,20}$/,
  message: '密码格式不正确（8～20 位，至少包含字母和数字）',
}

const DEMO_ACCOUNTS = [
  { title: '系统管理员', username: 'admin01', password: 'Admin1234', hint: '用户与权限、模块授权、审计与配置' },
  { title: '业务用户', username: 'user01', password: 'User12345', hint: '演示账号：含数据工程师、签派/分析用户等角色标签，模块权限可由系统管理员调整' },
]

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { addUserOpLog, addSystemLog } = useLog()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showDemoAccounts, setShowDemoAccounts] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    const name = username.trim()
    const pwd = password.trim()

    if (!name) {
      setError('请输入用户名')
      return
    }
    if (!pwd) {
      setError('请输入密码')
      return
    }

    if (!USERNAME_RULE.pattern.test(name)) {
      setError(USERNAME_RULE.message)
      return
    }
    if (!PASSWORD_RULE.pattern.test(pwd)) {
      setError(PASSWORD_RULE.message)
      return
    }

    const res = login(name, pwd)
    if (!res.ok) {
      setError(res.message || '登录失败')
      addSystemLog('exception', `登录失败：${name}`)
      return
    }
    addUserOpLog(res.user.name, '登录系统', '')
    addSystemLog('normal', `用户登录成功：${res.user.name}`)
    navigate(getFirstAllowedPath(res.user.moduleIds))
  }

  const fillDemo = (u, p) => {
    setUsername(u)
    setPassword(p)
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>DMC数据源处理系统</h1>
          <p>用户登录</p>
        </div>

        <div className={`login-demo-trigger${showDemoAccounts ? ' login-demo-trigger--open' : ''}`}>
          <button
            type="button"
            className="login-demo-info-btn"
            onClick={() => setShowDemoAccounts((v) => !v)}
            aria-expanded={showDemoAccounts}
            aria-label={showDemoAccounts ? '隐藏演示账号信息' : '显示演示账号信息'}
            title={showDemoAccounts ? '隐藏演示账号' : '显示演示账号'}
          >
            <svg className="login-demo-info-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.75" />
              <path
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                d="M12 7v6.5"
              />
              <circle cx="12" cy="17.25" r="1.35" fill="currentColor" />
            </svg>
          </button>
        </div>

        {showDemoAccounts && (
          <div className="login-demo-box">
            <div className="login-demo-title">演示账号（请任选其一登录）</div>
            <ul className="login-demo-list">
              {DEMO_ACCOUNTS.map((a) => (
                <li key={a.username}>
                  <div className="login-demo-row">
                    <span className="login-demo-label">{a.title}</span>
                    <code>
                      {a.username} / {a.password}
                    </code>
                    <button type="button" className="login-demo-fill" onClick={() => fillDemo(a.username, a.password)}>
                      填入
                    </button>
                  </div>
                  <div className="login-demo-hint">{a.hint}</div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label>用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              minLength={USERNAME_RULE.min}
              maxLength={USERNAME_RULE.max}
              pattern="[A-Za-z][A-Za-z0-9_]{3,19}"
              title={USERNAME_RULE.message}
              autoComplete="username"
            />
            <div className="login-field-hint">
              用户名要求：4～20 位，字母开头，仅字母/数字/下划线
            </div>
          </div>
          <div className="login-field">
            <label>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              minLength={PASSWORD_RULE.min}
              maxLength={PASSWORD_RULE.max}
              title={PASSWORD_RULE.message}
              autoComplete="current-password"
            />
            <div className="login-field-hint">
              密码要求：8～20 位，至少包含字母和数字
            </div>
          </div>
          {error && <div className="login-error">{error}</div>}
          <button type="submit" className="login-btn">
            登录
          </button>
        </form>
      </div>
    </div>
  )
}
