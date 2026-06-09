import { useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLog } from '../context/LogContext'
import UserPermissionsAdmin from '../components/UserPermissionsAdmin'
import { accountRoleDisplayName } from '../constants/userRoles'
import './PersonalCenter.css'

function LogToolbar({ startDate, endDate, onStart, onEnd, onExportCsv, onExportJson, allowExport }) {
  return (
    <div className="pc-log-toolbar">
      <label className="pc-date-label">
        开始日期
        <input type="date" value={startDate} onChange={(e) => onStart(e.target.value)} />
      </label>
      <label className="pc-date-label">
        结束日期
        <input type="date" value={endDate} onChange={(e) => onEnd(e.target.value)} />
      </label>
      {allowExport ? (
        <div className="pc-export-btns">
          <button type="button" className="pc-export-btn" onClick={onExportCsv}>
            导出 CSV
          </button>
          <button type="button" className="pc-export-btn secondary" onClick={onExportJson}>
            导出 JSON
          </button>
        </div>
      ) : (
        <span className="pc-export-readonly-hint">日志导出仅系统管理员可用</span>
      )}
    </div>
  )
}

export default function PersonalCenter() {
  const { user, logout, isAdmin, getAccessibleModuleLabels } = useAuth()
  const {
    userOpLogs,
    systemLogs,
    dataAccessLogs,
    addUserOpLog,
    filterByDateRange,
    exportLogsCsv,
    exportLogsJson,
  } = useLog()

  const admin = isAdmin()
  const [userTab, setUserTab] = useState('access') // access | data  (for non-admin)
  const [adminTab, setAdminTab] = useState('allAccess') // allAccess | allData | system | exception

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const myAccessLogs = useMemo(
    () => userOpLogs.filter((l) => l.user === user?.name),
    [userOpLogs, user?.name],
  )
  const myDataLogs = useMemo(
    () => dataAccessLogs.filter((l) => l.user === user?.name),
    [dataAccessLogs, user?.name],
  )

  const filteredMyAccess = useMemo(
    () => [...filterByDateRange(myAccessLogs, startDate, endDate)].reverse(),
    [myAccessLogs, startDate, endDate, filterByDateRange],
  )
  const filteredMyData = useMemo(
    () => [...filterByDateRange(myDataLogs, startDate, endDate)].reverse(),
    [myDataLogs, startDate, endDate, filterByDateRange],
  )

  const filteredAllAccess = useMemo(
    () => [...filterByDateRange(userOpLogs, startDate, endDate)].reverse(),
    [userOpLogs, startDate, endDate, filterByDateRange],
  )
  const filteredAllData = useMemo(
    () => [...filterByDateRange(dataAccessLogs, startDate, endDate)].reverse(),
    [dataAccessLogs, startDate, endDate, filterByDateRange],
  )
  const filteredSystem = useMemo(
    () => [...filterByDateRange(systemLogs, startDate, endDate)].reverse(),
    [systemLogs, startDate, endDate, filterByDateRange],
  )
  const filteredException = useMemo(
    () =>
      [...filterByDateRange(systemLogs.filter((l) => l.type === 'exception'), startDate, endDate)].reverse(),
    [systemLogs, startDate, endDate, filterByDateRange],
  )

  const handleLogout = () => {
    if (user) addUserOpLog(user.name, '退出登录', '')
    logout()
  }

  const roleLabel = accountRoleDisplayName(user?.role)

  if (!user) {
    return (
      <div className="pc-page">
        <p>请先登录</p>
      </div>
    )
  }

  return (
    <div className="pc-page">
      <h2 className="pc-title">个人中心</h2>

      <section className="pc-section">
        <h3 className="pc-section-title">用户信息</h3>
        <div className="pc-user-card">
          <div className="pc-user-card-left">
            <div className="pc-user-avatar">👤</div>
            <div className="pc-user-info">
              <div className="pc-user-name">{user.name}</div>
              <div className="pc-user-role">
                <span className="pc-role-label">登录名：</span>
                <span className="pc-role-value">{user.username}</span>
                <span className="pc-role-label" style={{ marginLeft: 12 }}>
                  角色：
                </span>
                <span className="pc-role-value">{roleLabel}</span>
              </div>
            </div>
          </div>
          <div className="pc-user-modules">
            <div className="pc-modules-center">
              <span className="pc-modules-label">可访问业务模块</span>
              <div className="pc-access-list">
                {getAccessibleModuleLabels.map((item) => (
                  <div key={item} className="pc-access-item">
                    <span className="pc-access-check">✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button type="button" className="pc-logout-btn" onClick={handleLogout}>
            退出登录
          </button>
        </div>
      </section>

      {admin && <UserPermissionsAdmin />}

      <section className="pc-section">
        <h3 className="pc-section-title">日志</h3>
        <LogToolbar
          allowExport={admin}
          startDate={startDate}
          endDate={endDate}
          onStart={setStartDate}
          onEnd={setEndDate}
          onExportCsv={() => {
            if (!window.confirm('确认导出当前日期筛选范围内的日志为 CSV 吗？（敏感操作）')) return
            if (admin) {
              if (adminTab === 'allAccess')
                exportLogsCsv('访问日志.csv', filteredAllAccess, [
                  { label: '时间', get: (r) => r.time },
                  { label: '用户', get: (r) => r.user },
                  { label: '行为', get: (r) => r.action },
                  { label: '详情', get: (r) => r.detail },
                ])
              else if (adminTab === 'allData')
                exportLogsCsv('数据访问日志.csv', filteredAllData, [
                  { label: '时间', get: (r) => r.time },
                  { label: '用户', get: (r) => r.user },
                  { label: '行为', get: (r) => r.action },
                  { label: '详情', get: (r) => r.detail },
                ])
              else if (adminTab === 'system')
                exportLogsCsv('系统运行日志.csv', filteredSystem.filter((l) => l.type !== 'exception'), [
                  { label: '时间', get: (r) => r.time },
                  { label: '类型', get: (r) => r.type },
                  { label: '内容', get: (r) => r.msg },
                ])
              else
                exportLogsCsv('异常日志.csv', filteredException, [
                  { label: '时间', get: (r) => r.time },
                  { label: '内容', get: (r) => r.msg },
                ])
            } else if (userTab === 'access') {
              exportLogsCsv('我的访问日志.csv', filteredMyAccess, [
                { label: '时间', get: (r) => r.time },
                { label: '行为', get: (r) => r.action },
                { label: '详情', get: (r) => r.detail },
              ])
            } else {
              exportLogsCsv('我的数据访问日志.csv', filteredMyData, [
                { label: '时间', get: (r) => r.time },
                { label: '行为', get: (r) => r.action },
                { label: '详情', get: (r) => r.detail },
              ])
            }
          }}
          onExportJson={() => {
            if (!window.confirm('确认导出当前日期筛选范围内的日志为 JSON 吗？（敏感操作）')) return
            if (admin) {
              if (adminTab === 'allAccess') exportLogsJson('访问日志.json', filteredAllAccess)
              else if (adminTab === 'allData') exportLogsJson('数据访问日志.json', filteredAllData)
              else if (adminTab === 'system')
                exportLogsJson('系统运行日志.json', filteredSystem.filter((l) => l.type !== 'exception'))
              else exportLogsJson('异常日志.json', filteredException)
            } else if (userTab === 'access') exportLogsJson('我的访问日志.json', filteredMyAccess)
            else exportLogsJson('我的数据访问日志.json', filteredMyData)
          }}
        />

        {admin ? (
          <>
            <div className="pc-log-tabs pc-log-tabs-wrap">
              <button
                type="button"
                className={`pc-log-tab ${adminTab === 'allAccess' ? 'active' : ''}`}
                onClick={() => setAdminTab('allAccess')}
              >
                全站用户访问日志
              </button>
              <button
                type="button"
                className={`pc-log-tab ${adminTab === 'allData' ? 'active' : ''}`}
                onClick={() => setAdminTab('allData')}
              >
                数据访问日志（全站）
              </button>
              <button
                type="button"
                className={`pc-log-tab ${adminTab === 'system' ? 'active' : ''}`}
                onClick={() => setAdminTab('system')}
              >
                系统运行日志
              </button>
              <button
                type="button"
                className={`pc-log-tab ${adminTab === 'exception' ? 'active' : ''}`}
                onClick={() => setAdminTab('exception')}
              >
                异常日志
              </button>
            </div>

            {adminTab === 'allAccess' && (
              <div className="pc-log-content">
                {filteredAllAccess.length ? (
                  <div className="pc-log-list pc-log-list-tall">
                    {filteredAllAccess.map((log) => (
                      <div key={log.id} className="pc-log-item">
                        <span className="pc-log-time">{log.time}</span>
                        <span className="pc-log-user">{log.user}</span>
                        <span className="pc-log-action">{log.action}</span>
                        {log.detail && <span className="pc-log-detail">{log.detail}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pc-log-empty">暂无记录</div>
                )}
              </div>
            )}

            {adminTab === 'allData' && (
              <div className="pc-log-content">
                {filteredAllData.length ? (
                  <div className="pc-log-list pc-log-list-tall">
                    {filteredAllData.map((log) => (
                      <div key={log.id} className="pc-log-item">
                        <span className="pc-log-time">{log.time}</span>
                        <span className="pc-log-user">{log.user}</span>
                        <span className="pc-log-action">{log.action}</span>
                        {log.detail && <span className="pc-log-detail">{log.detail}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pc-log-empty">暂无记录</div>
                )}
              </div>
            )}

            {adminTab === 'system' && (
              <div className="pc-log-content">
                {filteredSystem.filter((l) => l.type !== 'exception').length ? (
                  <div className="pc-log-list pc-log-list-tall">
                    {filteredSystem
                      .filter((l) => l.type !== 'exception')
                      .map((log) => (
                        <div key={log.id} className="pc-log-item">
                          <span className="pc-log-time">{log.time}</span>
                          <span className="pc-log-type pc-type-normal">正常</span>
                          <span className="pc-log-msg">{log.msg}</span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="pc-log-empty">暂无记录</div>
                )}
              </div>
            )}

            {adminTab === 'exception' && (
              <div className="pc-log-content">
                {filteredException.length ? (
                  <div className="pc-log-list pc-log-list-tall">
                    {filteredException.map((log) => (
                      <div key={log.id} className="pc-log-item pc-log-exception">
                        <span className="pc-log-time">{log.time}</span>
                        <span className="pc-log-type pc-type-exception">异常</span>
                        <span className="pc-log-msg">{log.msg}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pc-log-empty">暂无记录</div>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="pc-log-tabs">
              <button
                type="button"
                className={`pc-log-tab ${userTab === 'access' ? 'active' : ''}`}
                onClick={() => setUserTab('access')}
              >
                我的访问日志
              </button>
              <button
                type="button"
                className={`pc-log-tab ${userTab === 'data' ? 'active' : ''}`}
                onClick={() => setUserTab('data')}
              >
                我的数据访问日志
              </button>
            </div>
            {userTab === 'access' ? (
              <div className="pc-log-content">
                {filteredMyAccess.length ? (
                  <div className="pc-log-list pc-log-list-tall">
                    {filteredMyAccess.map((log) => (
                      <div key={log.id} className="pc-log-item">
                        <span className="pc-log-time">{log.time}</span>
                        <span className="pc-log-action">{log.action}</span>
                        {log.detail && <span className="pc-log-detail">{log.detail}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pc-log-empty">暂无记录</div>
                )}
              </div>
            ) : (
              <div className="pc-log-content">
                {filteredMyData.length ? (
                  <div className="pc-log-list pc-log-list-tall">
                    {filteredMyData.map((log) => (
                      <div key={log.id} className="pc-log-item">
                        <span className="pc-log-time">{log.time}</span>
                        <span className="pc-log-action">{log.action}</span>
                        {log.detail && <span className="pc-log-detail">{log.detail}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pc-log-empty">暂无记录</div>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
