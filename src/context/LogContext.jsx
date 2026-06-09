import { createContext, useContext, useState, useCallback, useMemo } from 'react'

const LogContext = createContext(null)

const LS_USER_OP = 'flight_user_op_logs'
const LS_SYSTEM = 'flight_system_logs'
const LS_DATA = 'flight_data_access_logs'

function nowParts() {
  const d = new Date()
  return {
    ts: d.getTime(),
    time: d.toLocaleString('zh-CN'),
    dateKey: d.toISOString().slice(0, 10),
  }
}

function migrateLogs(arr, defaults) {
  if (!Array.isArray(arr)) return []
  return arr.map((row, i) => ({
    ...defaults,
    ...row,
    ts: typeof row.ts === 'number' ? row.ts : Date.now() - (arr.length - i) * 1000,
    dateKey: row.dateKey || (row.time ? guessDateKey(row.time) : new Date().toISOString().slice(0, 10)),
  }))
}

function guessDateKey(timeStr) {
  const m = String(timeStr).match(/(\d{4})[/-](\d{1,2})[/-](\d{1,2})/)
  if (m) {
    const y = m[1]
    const mo = String(m[2]).padStart(2, '0')
    const da = String(m[3]).padStart(2, '0')
    return `${y}-${mo}-${da}`
  }
  return new Date().toISOString().slice(0, 10)
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

const initSystemLogs = () => {
  const raw = loadJson(LS_SYSTEM, null)
  if (raw?.length) return migrateLogs(raw, { type: 'normal' })
  const { ts, time, dateKey } = nowParts()
  return [{ id: 1, type: 'normal', msg: '系统启动完成', time, ts, dateKey }]
}

export function LogProvider({ children }) {
  const [userOpLogs, setUserOpLogs] = useState(() => migrateLogs(loadJson(LS_USER_OP, []), {}))
  const [systemLogs, setSystemLogs] = useState(initSystemLogs)
  const [dataAccessLogs, setDataAccessLogs] = useState(() => migrateLogs(loadJson(LS_DATA, []), {}))

  const persistSlice = useCallback((key, next, max = 500) => {
    const sliced = next.slice(-max)
    localStorage.setItem(key, JSON.stringify(sliced))
    return sliced
  }, [])

  const addUserOpLog = useCallback((userName, action, detail = '') => {
    const { ts, time, dateKey } = nowParts()
    const log = {
      id: `${ts}-${Math.random().toString(36).slice(2, 8)}`,
      user: userName,
      action,
      detail,
      time,
      ts,
      dateKey,
    }
    setUserOpLogs((prev) => persistSlice(LS_USER_OP, [...prev, log]))
  }, [persistSlice])

  const addSystemLog = useCallback(
    (type, msg) => {
      const { ts, time, dateKey } = nowParts()
      const log = {
        id: `${ts}-${Math.random().toString(36).slice(2, 8)}`,
        type: type || 'normal',
        msg,
        time,
        ts,
        dateKey,
      }
      setSystemLogs((prev) => persistSlice(LS_SYSTEM, [...prev, log]))
    },
    [persistSlice],
  )

  const addDataAccessLog = useCallback(
    (userName, action, detail = '') => {
      const { ts, time, dateKey } = nowParts()
      const log = {
        id: `${ts}-${Math.random().toString(36).slice(2, 8)}`,
        user: userName,
        action,
        detail,
        time,
        ts,
        dateKey,
      }
      setDataAccessLogs((prev) => persistSlice(LS_DATA, [...prev, log]))
    },
    [persistSlice],
  )

  const filterByDateRange = useCallback((rows, startDate, endDate) => {
    if (!startDate && !endDate) return rows
    return rows.filter((r) => {
      const dk = r.dateKey || guessDateKey(r.time)
      if (startDate && dk < startDate) return false
      if (endDate && dk > endDate) return false
      return true
    })
  }, [])

  const exportLogsCsv = useCallback((filename, rows, columns) => {
    const sep = ','
    const esc = (v) => {
      const s = v == null ? '' : String(v)
      if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
      return s
    }
    const header = columns.map((c) => c.label).join(sep)
    const lines = rows.map((row) => columns.map((c) => esc(c.get(row))).join(sep))
    const bom = '\uFEFF'
    const blob = new Blob([bom + [header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const exportLogsJson = useCallback((filename, rows) => {
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const value = useMemo(
    () => ({
      userOpLogs,
      systemLogs,
      dataAccessLogs,
      addUserOpLog,
      addSystemLog,
      addDataAccessLog,
      filterByDateRange,
      exportLogsCsv,
      exportLogsJson,
    }),
    [
      userOpLogs,
      systemLogs,
      dataAccessLogs,
      addUserOpLog,
      addSystemLog,
      addDataAccessLog,
      filterByDateRange,
      exportLogsCsv,
      exportLogsJson,
    ],
  )

  return <LogContext.Provider value={value}>{children}</LogContext.Provider>
}

export function useLog() {
  const ctx = useContext(LogContext)
  if (!ctx) {
    return {
      userOpLogs: [],
      systemLogs: [],
      dataAccessLogs: [],
      addUserOpLog: () => {},
      addSystemLog: () => {},
      addDataAccessLog: () => {},
      filterByDateRange: (rows) => rows,
      exportLogsCsv: () => {},
      exportLogsJson: () => {},
    }
  }
  return ctx
}
