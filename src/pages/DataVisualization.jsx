import { useState, useEffect, useMemo, useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import SDInstrumentRestoration from './SDInstrumentRestoration'
import {
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts'
import {
  mockFlightsForSelect,
  mockAircraftList,
} from '../data/mockVisualization'
import { mockFlights } from '../data/mockFlights'
import { decodingLibraryData } from '../data/mockDataParsing'
import arinc429Params from '../data/arinc429Params.json'
import { getDefaultInstruments } from '../data/defaultInstruments'
import './DataVisualization.css'

const PAGE_SIZE = 10
const CHART_TYPES = ['参数曲线', '散点', '柱状图', '热力图']
const DEFAULT_FLIGHT_DURATION_MIN = 120 // 点击航班进入：默认模拟时长（分钟）
const AIRCRAFT_PLAYBACK_DURATION_MIN = 360 // 选择飞机号进入：回放/曲线总长度（分钟）
const DEFAULT_AIRCRAFT_RANGE_MIN = 120 // 选择飞机号进入：默认显示最近 2 小时
const MAX_AIRCRAFT_RANGE_MIN = 180 // 选择飞机号进入：最多 3 小时
const ZOOM_LEVELS = [0.5, 1, 2, 4, 8] // 进度条缩放单位（分钟/像素）
const DV_CACHE_KEY = 'dv_last_selection_v1'

function pad2(n) {
  return String(n).padStart(2, '0')
}

function fmtDateTime(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '—'
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}

function parseHHmm(str) {
  const s = String(str || '').trim()
  const m = s.match(/^(\d{1,2}):(\d{2})/)
  if (!m) return null
  const hh = Number(m[1])
  const mm = Number(m[2])
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null
  return { hh, mm }
}

function buildLocalDateTime(dateStr, hhmmStr) {
  const ds = String(dateStr || '').trim()
  const tm = parseHHmm(hhmmStr)
  if (!ds || !tm) return null
  const d = new Date(`${ds}T${pad2(tm.hh)}:${pad2(tm.mm)}:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

function addMinutes(d, minutes) {
  const ms = Number(minutes) * 60 * 1000
  return new Date(d.getTime() + ms)
}

function clampDate(d, min, max) {
  const t = d.getTime()
  const tMin = min.getTime()
  const tMax = max.getTime()
  return new Date(Math.min(tMax, Math.max(tMin, t)))
}

function toDateTimeLocalValue(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function parseDateTimeLocalValue(s) {
  const v = String(s || '').trim()
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d
}

function diffMinutes(a, b) {
  return (b.getTime() - a.getTime()) / 60000
}

function pickLatestFlightForTail(tailNo) {
  const tn = String(tailNo || '').trim()
  if (!tn) return null

  const list = mockFlights.filter((f) => String(f.tailNo || '').trim() === tn)
  if (list.length === 0) return null

  const scoreTs = (f) => {
    const d = String(f.date || '')
    const t = String(f.actualDep || f.schedDep || '00:00')
    const ts = Date.parse(`${d}T${t}:00`)
    return Number.isFinite(ts) ? ts : Number.NEGATIVE_INFINITY
  }

  const withData = list.filter((f) => f.hasData)
  const pool = withData.length > 0 ? withData : list
  return pool.reduce((best, cur) => (scoreTs(cur) > scoreTs(best) ? cur : best), pool[0])
}

function aircraftToLatestFlight(tailNo, fallbackDate) {
  const latest = pickLatestFlightForTail(tailNo)
  if (latest) {
    return {
      __entry: 'flight',
      id: latest.id,
      flightNo: latest.flightNo,
      tailNo: latest.tailNo,
      aircraftNo: latest.tailNo,
      model: latest.model,
      depStn: latest.depStn,
      arrStn: latest.arrStn,
      depAirport: latest.depStn,
      arrAirport: latest.arrStn,
      date: latest.date,
      schedDep: latest.schedDep,
      schedArr: latest.schedArr,
      actualDep: latest.actualDep,
      actualArr: latest.actualArr,
    }
  }
  // 兜底：没有匹配到航班时仍可进入（按默认 2 小时模拟）
  return {
    __entry: 'flight',
    flightNo: String(tailNo || '—'),
    tailNo: String(tailNo || ''),
    aircraftNo: String(tailNo || ''),
    model: '-',
    depAirport: '-',
    arrAirport: '-',
    date: fallbackDate,
    schedDep: '08:00',
    schedArr: '10:00',
  }
}

function safeJsonParse(s) {
  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}

function loadCachedSelection() {
  try {
    const raw = localStorage.getItem(DV_CACHE_KEY)
    const data = safeJsonParse(raw)
    if (!data || typeof data !== 'object') return null
    const flight = data.flight
    if (!flight || typeof flight !== 'object') return null
    const flightNo = String(flight.flightNo || '').trim()
    const aircraftNo = String(flight.aircraftNo || flight.tailNo || '').trim()
    if (!flightNo && !aircraftNo) return null
    // 兼容旧缓存（曾用 __entry=aircraft）：现在统一映射为“最近一班航班”
    if (flight.__entry === 'aircraft') {
      const tn = String(flight.aircraftNo || flight.tailNo || '').trim()
      return aircraftToLatestFlight(tn, String(flight.date || '').trim() || '2026-03-19')
    }
    return flight
  } catch {
    return null
  }
}

function saveCachedSelection(flight) {
  try {
    if (!flight) return
    localStorage.setItem(DV_CACHE_KEY, JSON.stringify({ t: Date.now(), flight }))
  } catch {
    // ignore
  }
}

// 将进度分钟数转换为 HH:mm:ss 时间字符串（基于回放起点）
function progressToTimeStr(progressMin, startDate) {
  if (!(startDate instanceof Date) || Number.isNaN(startDate.getTime())) {
    const m = Math.floor(progressMin % 60)
    const s = Math.floor((progressMin % 1) * 60)
    const h = Math.floor(progressMin / 60)
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`
  }
  const d = addMinutes(startDate, progressMin)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
}
const LINE_COLORS = ['#40a9ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16']

/** 同一仪表内区分参数（避免仅 paramEn 重复时冲突） */
function chartParamKey(p) {
  return `${p.paramEn}\0${p.paramCn}`
}

function decodeLibSeedIndex(flight) {
  const len = decodingLibraryData.length || 1
  const n = Number(flight?.id)
  if (Number.isFinite(n) && n > 0) {
    return (n - 1) % len
  }
  const s = `${flight?.flightNo || ''}_${flight?.aircraftNo || flight?.tailNo || ''}`
  let h = 0
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0
  }
  return h % len
}

export default function DataVisualization() {
  const location = useLocation()
  const flightFromState = location.state?.flight
  const initialView = location.state?.view === 'sd' ? 'sd' : 'charts'

  const cachedFlight = useMemo(() => loadCachedSelection(), [])
  // 关键：首屏就根据是否有航班参数/缓存决定是否弹窗，避免跳转时“先弹窗再隐藏”的闪烁
  const [currentFlight, setCurrentFlight] = useState(() => flightFromState ?? cachedFlight ?? null)
  const [showFlightModal, setShowFlightModal] = useState(() => !(flightFromState ?? cachedFlight))
  const [activeView, setActiveView] = useState(() => initialView)
  const [showParamModal, setShowParamModal] = useState(false)
  const [dataSource, setDataSource] = useState('429实时')
  const [activeTab, setActiveTab] = useState('flightNo')
  const [flightFilters, setFlightFilters] = useState({
    flightNo: '',
    aircraftNo: '',
    date: '2026-03-19',
  })
  const [aircraftSearch, setAircraftSearch] = useState('')
  const [selectedFlight, setSelectedFlight] = useState(null)
  const [selectedAircraft, setSelectedAircraft] = useState(null)
  const [flights, setFlights] = useState(mockFlightsForSelect)
  const [aircraftList] = useState(mockAircraftList)
  const [currentPage, setCurrentPage] = useState(1)
  const [aircraftDisplayRangeMin] = useState(DEFAULT_AIRCRAFT_RANGE_MIN)
  const [aircraftRange, setAircraftRange] = useState(() => ({
    start: null,
    end: null,
  }))

  // 添加参数弹框
  const [selectedInstrument, setSelectedInstrument] = useState('')
  const [selectedParams, setSelectedParams] = useState([])
  const [paramSearch, setParamSearch] = useState({ code: '', cn: '' })
  const [chartType, setChartType] = useState(0)
  const [progressTime, setProgressTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [refreshIntervalSec, setRefreshIntervalSec] = useState(1) // 刷新间隔（秒）
  const [zoomLevel, setZoomLevel] = useState(1)
  const [addedInstruments, setAddedInstruments] = useState([]) // [{ instrumentName, params: [{ paramEn, paramCn }] }]
  const [expandedInstruments, setExpandedInstruments] = useState(new Set())
  const [activeInstrumentForChart, setActiveInstrumentForChart] = useState(null)
  /** 曲线/表格：按仪表名记录各参数是否显示（缺省 true，仅显式 false 为隐藏） */
  const [chartParamVisibilityByInstrument, setChartParamVisibilityByInstrument] = useState({})
  const [paramCurrentPage, setParamCurrentPage] = useState(1)
  const [sdPlaybackMinimized, setSdPlaybackMinimized] = useState(false)
  const sdMainRef = useRef(null)
  const [sdDockStyle, setSdDockStyle] = useState(null)

  const isAircraftEntry = currentFlight?.__entry === 'aircraft'

  const timeline = useMemo(() => {
    if (!currentFlight) return null

    if (isAircraftEntry) {
      const playbackEnd = new Date()
      const playbackStart = addMinutes(playbackEnd, -AIRCRAFT_PLAYBACK_DURATION_MIN)
      const headerEnd = playbackEnd
      const headerStart = addMinutes(headerEnd, -Math.min(MAX_AIRCRAFT_RANGE_MIN, Math.max(60, aircraftDisplayRangeMin)))
      return {
        mode: 'aircraft',
        playbackStart,
        playbackEnd,
        headerStart,
        headerEnd,
        playbackDurationMin: AIRCRAFT_PLAYBACK_DURATION_MIN,
      }
    }

    const dateStr = currentFlight.date || ''
    const depStr = currentFlight.actualDep || currentFlight.schedDep || currentFlight.depTime || '08:00'
    const arrStr = currentFlight.actualArr || currentFlight.schedArr || currentFlight.arrTime || ''
    let playbackStart = buildLocalDateTime(dateStr, depStr) || new Date(`${String(dateStr || '2026-03-19')}T08:00:00`)
    let playbackEnd = null
    const parsedArr = buildLocalDateTime(dateStr, arrStr)
    if (parsedArr) {
      playbackEnd = parsedArr
      if (playbackEnd.getTime() < playbackStart.getTime()) {
        playbackEnd = addMinutes(playbackEnd, 24 * 60)
      }
    } else {
      playbackEnd = addMinutes(playbackStart, DEFAULT_FLIGHT_DURATION_MIN)
    }
    let duration = diffMinutes(playbackStart, playbackEnd)
    if (!Number.isFinite(duration) || duration <= 0) duration = DEFAULT_FLIGHT_DURATION_MIN
    duration = Math.min(AIRCRAFT_PLAYBACK_DURATION_MIN, Math.max(10, Math.round(duration)))
    playbackEnd = addMinutes(playbackStart, duration)

    return {
      mode: 'flight',
      playbackStart,
      playbackEnd,
      headerStart: playbackStart,
      headerEnd: playbackEnd,
      playbackDurationMin: duration,
    }
  }, [currentFlight, isAircraftEntry, aircraftDisplayRangeMin])

  // aircraft 入口：允许在 6 小时回放内选择任意 ≤3 小时窗口
  useEffect(() => {
    if (!timeline || timeline.mode !== 'aircraft') return
    setAircraftRange((prev) => {
      const hasInit = prev?.start instanceof Date && prev?.end instanceof Date
      if (hasInit) return prev
      const end = timeline.playbackEnd
      const start = addMinutes(end, -DEFAULT_AIRCRAFT_RANGE_MIN)
      return { start, end }
    })
  }, [timeline?.mode, timeline?.playbackEnd])

  const aircraftRangeError = useMemo(() => {
    if (!timeline || timeline.mode !== 'aircraft') return ''
    const s = aircraftRange.start
    const e = aircraftRange.end
    if (!(s instanceof Date) || !(e instanceof Date)) return ''
    const minutes = diffMinutes(s, e)
    if (minutes <= 0) return '结束时间需晚于开始时间'
    if (minutes > MAX_AIRCRAFT_RANGE_MIN) return '时间范围最多 3 小时'
    return ''
  }, [timeline?.mode, aircraftRange.start, aircraftRange.end])

  const playbackDurationMin = timeline?.playbackDurationMin ?? DEFAULT_FLIGHT_DURATION_MIN
  const playbackNow = useMemo(() => {
    if (!timeline?.playbackStart) return null
    return addMinutes(timeline.playbackStart, progressTime)
  }, [timeline?.playbackStart, progressTime])

  const renderPlaybackSection = ({ docked, minimized } = {}) => (
    <div
      className={`dv-progress-section${docked ? ' dv-progress-section--docked' : ''}${minimized ? ' dv-progress-section--minimized' : ''}`}
    >
      <div className="dv-progress-label">
        <span>航班历史回放</span>
        <div className="dv-progress-right">
          {docked ? (
            <button
              type="button"
              className="dv-min-btn"
              onClick={() => setSdPlaybackMinimized((p) => !p)}
              title={minimized ? '恢复显示时间轴' : '最小化隐藏时间轴'}
            >
              {minimized ? '▴ 展开' : '▾ 最小化'}
            </button>
          ) : null}
          <button
            type="button"
            className={`dv-play-btn ${isPlaying ? 'playing' : ''}`}
            onClick={() => setIsPlaying((p) => !p)}
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? '⏸ 暂停' : '▶ 播放'}
          </button>
          <span className="dv-progress-time">
            {progressToTimeStr(progressTime, timeline?.playbackStart)} / {playbackDurationMin} 分钟
          </span>
        </div>
      </div>
      {minimized ? null : (
      <div className="dv-progress-bar-wrap">
        <div className="dv-progress-slider-row">
          <span className="dv-progress-time-label">{progressToTimeStr(0, timeline?.playbackStart)}</span>
          <input
            type="range"
            min={0}
            max={playbackDurationMin}
            step={0.1}
            value={progressTime}
            onChange={(e) => setProgressTime(Number(e.target.value))}
            className="dv-progress-slider"
          />
          <span className="dv-progress-time-label">{progressToTimeStr(playbackDurationMin, timeline?.playbackStart)}</span>
        </div>
        <div className="dv-progress-current-time">
          当前时间：<span className="dv-progress-time-value">{progressToTimeStr(progressTime, timeline?.playbackStart)}</span>
        </div>
      </div>
      )}
      {minimized ? null : (
      <div className="dv-progress-controls">
        <div className="dv-progress-zoom">
          <span>缩放:</span>
          {ZOOM_LEVELS.map((z, i) => (
            <button
              key={z}
              type="button"
              className={`dv-zoom-btn ${zoomLevel === i ? 'active' : ''}`}
              onClick={() => setZoomLevel(i)}
            >
              {z}x
            </button>
          ))}
        </div>
        <div className="dv-refresh-interval">
          <span>刷新间隔:</span>
          <select
            value={refreshIntervalSec}
            onChange={(e) => setRefreshIntervalSec(Number(e.target.value))}
            className="dv-refresh-select"
          >
            <option value={0.5}>0.5 秒</option>
            <option value={1}>1 秒</option>
            <option value={2}>2 秒</option>
            <option value={5}>5 秒</option>
            <option value={10}>10 秒</option>
          </select>
        </div>
      </div>
      )}
    </div>
  )

  useLayoutEffect(() => {
    if (activeView !== 'sd') return
    const el = sdMainRef.current
    if (!el) return

    let raf = 0
    const update = () => {
      if (!sdMainRef.current) return
      const r = sdMainRef.current.getBoundingClientRect()
      setSdDockStyle({
        left: `${Math.max(0, r.left)}px`,
        width: `${Math.max(0, r.width)}px`,
      })
    }
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
    }
  }, [activeView])

  const instruments = arinc429Params?.instruments || []
  const currentInstrumentParams = useMemo(() => {
    const inst = instruments.find((i) => i.name === selectedInstrument)
    return inst?.params || []
  }, [instruments, selectedInstrument])

  const filteredParams = useMemo(() => {
    let list = currentInstrumentParams
    if (paramSearch.code) {
      list = list.filter((p) =>
        p.paramEn.toLowerCase().includes(paramSearch.code.toLowerCase())
      )
    }
    if (paramSearch.cn) {
      list = list.filter((p) =>
        p.paramCn.includes(paramSearch.cn)
      )
    }
    return list
  }, [currentInstrumentParams, paramSearch])

  const paramPageSize = 10
  const paramTotalPages = Math.ceil(filteredParams.length / paramPageSize) || 1
  const displayedParams = filteredParams.slice(
    (paramCurrentPage - 1) * paramPageSize,
    paramCurrentPage * paramPageSize
  )

  const toggleParam = (param) => {
    const key = `${param.paramEn}_${param.paramCn}`
    const exists = selectedParams.some(
      (p) => p.paramEn === param.paramEn && p.paramCn === param.paramCn
    )
    if (exists) {
      setSelectedParams(selectedParams.filter((p) => !(p.paramEn === param.paramEn && p.paramCn === param.paramCn)))
    } else {
      setSelectedParams([...selectedParams, param])
    }
  }

  const removeParam = (param) => {
    setSelectedParams(selectedParams.filter(
      (p) => !(p.paramEn === param.paramEn && p.paramCn === param.paramCn)
    ))
  }

  const activeInstrument = useMemo(
    () => addedInstruments.find((i) => i.instrumentName === activeInstrumentForChart),
    [addedInstruments, activeInstrumentForChart]
  )

  useEffect(() => {
    setChartParamVisibilityByInstrument((prev) => {
      const next = { ...prev }
      const instNames = new Set(addedInstruments.map((i) => i.instrumentName))
      for (const key of Object.keys(next)) {
        if (!instNames.has(key)) delete next[key]
      }
      for (const inst of addedInstruments) {
        const prevMap = next[inst.instrumentName] || {}
        const merged = { ...prevMap }
        for (const p of inst.params || []) {
          const k = chartParamKey(p)
          if (merged[k] === undefined) merged[k] = true
        }
        const validKeys = new Set((inst.params || []).map(chartParamKey))
        for (const k of Object.keys(merged)) {
          if (!validKeys.has(k)) delete merged[k]
        }
        next[inst.instrumentName] = merged
      }
      return next
    })
  }, [addedInstruments])

  const visibleChartParams = useMemo(() => {
    const params = activeInstrument?.params || []
    const name = activeInstrument?.instrumentName
    if (!name) return []
    const map = chartParamVisibilityByInstrument[name] || {}
    return params.filter((p) => map[chartParamKey(p)] !== false)
  }, [activeInstrument, chartParamVisibilityByInstrument])

  const toggleChartParamVisibility = (instrumentName, p) => {
    const k = chartParamKey(p)
    setChartParamVisibilityByInstrument((prev) => {
      const cur = prev[instrumentName] || {}
      const wasOn = cur[k] !== false
      return {
        ...prev,
        [instrumentName]: { ...cur, [k]: !wasOn },
      }
    })
  }

  const chartData = useMemo(() => {
    const params = activeInstrument?.params || []
    if (params.length === 0) return []
    const count = 60
    return Array.from({ length: count }, (_, i) => {
      const t = (i / count) * playbackDurationMin
      const row = {
        time: t,
        label: progressToTimeStr(t, timeline?.playbackStart),
      }
      params.forEach((p, idx) => {
        const base = 50 + Math.sin((t + idx * 5) / 10) * 20
        const noise = (Math.random() - 0.5) * 10
        row[p.paramEn] = Math.max(0, Math.min(100, base + noise))
      })
      return row
    })
  }, [activeInstrument, playbackDurationMin, timeline?.playbackStart])

  const viewWindow = useMemo(() => {
    const zoom = ZOOM_LEVELS[zoomLevel] ?? 1
    const baseWindow = isAircraftEntry
      ? Math.min(
          MAX_AIRCRAFT_RANGE_MIN,
          Math.max(5, diffMinutes(aircraftRange.start ?? timeline?.headerStart ?? new Date(), aircraftRange.end ?? timeline?.headerEnd ?? new Date()))
        )
      : playbackDurationMin
    const windowMinutes = Math.min(playbackDurationMin, Math.max(5, baseWindow / zoom))
    const start = Math.max(0, Math.min(progressTime - windowMinutes / 2, playbackDurationMin - windowMinutes))
    const end = Math.min(playbackDurationMin, start + windowMinutes)
    return { start, end }
  }, [progressTime, zoomLevel, playbackDurationMin, isAircraftEntry, aircraftRange.start, aircraftRange.end, timeline?.headerStart, timeline?.headerEnd])

  const displayData = useMemo(() => {
    const { start, end } = viewWindow
    return chartData.filter((d) => d.time >= start && d.time <= end)
  }, [chartData, viewWindow])

  /** 当前航班译码库名称 / 版本号 / 引擎类型（显式字段优先，否则按航班 id 或航班号+机号映射 mock 译码库） */
  const flightDecodeMeta = useMemo(() => {
    if (!currentFlight) return null
    const lib = decodingLibraryData[decodeLibSeedIndex(currentFlight)] || {}
    const ref = lib.refVersion != null ? String(lib.refVersion).trim() : ''
    const libraryName =
      currentFlight.decodeLibraryName ??
      currentFlight.libraryName ??
      lib.decodeVersion ??
      '—'
    const version =
      currentFlight.decodeVersion ??
      currentFlight.version ??
      (ref || lib.decodeVersion || '—')
    const engine = currentFlight.engineType ?? lib.engineType ?? '—'
    return { libraryName, version, engine }
  }, [currentFlight])

  // 每秒参数值表格数据（与左侧勾选可见参数联动）
  const tableData = useMemo(() => {
    if (visibleChartParams.length === 0) return []
    const { start, end } = viewWindow
    const totalSeconds = Math.min(3600, Math.max(0, Math.floor((end - start) * 60)))
    return Array.from({ length: totalSeconds }, (_, i) => {
      const t = start + i / 60
      const row = {
        time: t,
        label: progressToTimeStr(t, timeline?.playbackStart),
      }
      visibleChartParams.forEach((p, idx) => {
        const base = 50 + Math.sin((t + idx * 5) / 10) * 20
        const seed = Math.sin((t * 100 + idx) * 7) * 0.5
        const val = Math.max(0, Math.min(100, base + seed * 10))
        row[p.paramEn] = val.toFixed(2)
      })
      return row
    })
  }, [visibleChartParams, viewWindow, timeline?.playbackStart])

  useEffect(() => {
    if (flightFromState) {
      const next = { __entry: flightFromState.__entry ?? 'flight', ...flightFromState }
      setCurrentFlight(next)
      setShowFlightModal(false)
      saveCachedSelection(next)
    } else {
      // 没有路由参数时：若有缓存则不弹窗
      const cached = loadCachedSelection()
      if (cached) {
        setCurrentFlight((prev) => prev ?? cached)
        setShowFlightModal(false)
      } else {
        setShowFlightModal(true)
      }
    }
  }, [flightFromState])

  // 只要当前航班发生变化：重置为默认 3 个仪表、默认 5 个参数（保持与图2一致）
  useEffect(() => {
    if (!currentFlight) return
    const defaults = getDefaultInstruments()
    const firstName = defaults[0]?.instrumentName || null
    setAddedInstruments(defaults)
    // 页面刷新/首次进入：仅展开第一个仪表，其余折叠
    setExpandedInstruments(firstName ? new Set([firstName]) : new Set())
    setActiveInstrumentForChart(firstName)
    setProgressTime(0)
    setIsPlaying(false)
  }, [
    currentFlight?.__entry,
    currentFlight?.id,
    currentFlight?.decodedSegmentId,
    currentFlight?.flightNo,
    currentFlight?.aircraftNo,
    currentFlight?.tailNo,
    currentFlight?.date,
  ])

  useEffect(() => {
    setCurrentPage(1)
  }, [activeTab])

  useEffect(() => {
    setParamCurrentPage(1)
  }, [selectedInstrument, paramSearch.code, paramSearch.cn])

  // 航班历史回放：按自定义刷新间隔自动播放，图表和表格随 progressTime 联动刷新
  useEffect(() => {
    if (!isPlaying) return
    const intervalMs = refreshIntervalSec * 1000
    const advanceMin = refreshIntervalSec / 60 // 每次推进的分钟数
    const timer = setInterval(() => {
      setProgressTime((t) => {
        const next = t + advanceMin
        if (next >= playbackDurationMin) {
          setIsPlaying(false)
          return playbackDurationMin
        }
        return next
      })
    }, intervalMs)
    return () => clearInterval(timer)
  }, [isPlaying, refreshIntervalSec, playbackDurationMin])

  const handleQueryFlights = () => {
    let result = mockFlightsForSelect
    if (flightFilters.flightNo) {
      result = result.filter((f) =>
        f.flightNo.toLowerCase().includes(flightFilters.flightNo.toLowerCase())
      )
    }
    if (flightFilters.aircraftNo) {
      result = result.filter((f) =>
        f.aircraftNo.toLowerCase().includes(flightFilters.aircraftNo.toLowerCase())
      )
    }
    setFlights(result)
    setCurrentPage(1)
  }

  const handleConfirmFlight = () => {
    const selected = activeTab === 'flightNo' ? selectedFlight : selectedAircraft
    if (selected) {
      const flight = activeTab === 'flightNo'
        ? { __entry: 'flight', ...selected }
        : aircraftToLatestFlight(selected, flightFilters.date)
      setCurrentFlight(flight)
      saveCachedSelection(flight)
      setShowFlightModal(false)
      setActiveView('charts')
    }
  }

  const handleAddParamConfirm = () => {
    if (selectedParams.length > 0 && selectedInstrument) {
      setAddedInstruments((prev) => {
        const existing = prev.find((i) => i.instrumentName === selectedInstrument)
        const newParams = selectedParams.filter(
          (p) => !existing?.params.some((a) => a.paramEn === p.paramEn && a.paramCn === p.paramCn)
        )
        if (existing) {
          return prev.map((i) =>
            i.instrumentName === selectedInstrument
              ? { ...i, params: [...i.params, ...newParams] }
              : i
          )
        }
        return [...prev, { instrumentName: selectedInstrument, params: [...selectedParams] }]
      })
      // 左侧菜单排他展开：新增/修改参数后默认只展开当前仪表
      setExpandedInstruments(new Set([selectedInstrument]))
      setActiveInstrumentForChart(selectedInstrument)
    }
    setShowParamModal(false)
    setSelectedInstrument('')
    setSelectedParams([])
  }

  const toggleInstrumentExpand = (name) => {
    setExpandedInstruments((prev) => (prev.has(name) ? new Set() : new Set([name])))
    setActiveInstrumentForChart((prev) => (prev === name ? null : name))
  }

  const paginatedFlights = flights.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const filteredAircraft = aircraftSearch
    ? aircraftList.filter((a) =>
        a.toLowerCase().includes(aircraftSearch.toLowerCase())
      )
    : aircraftList
  const paginatedAircraft = filteredAircraft.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const totalItems = activeTab === 'flightNo' ? flights.length : filteredAircraft.length
  const totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1

  const renderChart = () => {
    const params = activeInstrument?.params || []
    if (displayData.length === 0 || params.length === 0) {
      return (
        <div className="dv-chart-placeholder">
          {addedInstruments.length > 0
            ? '点击左侧仪表名称查看对应参数曲线'
            : '点击「添加仪表及参数」选择仪表和参数'}
        </div>
      )
    }
    if (visibleChartParams.length === 0) {
      return (
        <div className="dv-chart-placeholder">
          请在左侧勾选至少一个参数以显示曲线
        </div>
      )
    }

    switch (CHART_TYPES[chartType]) {
      case '参数曲线':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={displayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
              <XAxis dataKey="label" stroke="#595959" fontSize={12} />
              <YAxis stroke="#595959" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e8e8e8' }}
                labelStyle={{ color: '#595959' }}
              />
              <Legend
                wrapperStyle={{ paddingTop: 12 }}
                formatter={(value) => {
                  const p = visibleChartParams.find((x) => x.paramEn === value)
                  return p ? `${p.paramCn} (${p.paramEn})` : value
                }}
                iconType="line"
                iconSize={12}
              />
              {visibleChartParams.map((p, idx) => (
                <Line
                  key={chartParamKey(p)}
                  type="monotone"
                  dataKey={p.paramEn}
                  stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                  name={p.paramEn}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )
      case '散点':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
              <XAxis dataKey="label" stroke="#595959" fontSize={12} />
              <YAxis stroke="#595959" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e8e8e8' }}
              />
              <Legend
                wrapperStyle={{ paddingTop: 12 }}
                formatter={(value) => {
                  const p = visibleChartParams.find((x) => x.paramEn === value)
                  return p ? `${p.paramCn} (${p.paramEn})` : value
                }}
              />
              {visibleChartParams.map((p, idx) => (
                <Scatter
                  key={chartParamKey(p)}
                  data={displayData}
                  dataKey={p.paramEn}
                  fill={LINE_COLORS[idx % LINE_COLORS.length]}
                  name={p.paramEn}
                >
                  {displayData.map((_, i) => (
                    <Cell key={i} fill={LINE_COLORS[idx % LINE_COLORS.length]} />
                  ))}
                </Scatter>
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        )
      case '柱状图':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={displayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
              <XAxis dataKey="label" stroke="#595959" fontSize={12} />
              <YAxis stroke="#595959" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e8e8e8' }}
              />
              <Legend
                wrapperStyle={{ paddingTop: 12 }}
                formatter={(value) => {
                  const p = visibleChartParams.find((x) => x.paramEn === value)
                  return p ? `${p.paramCn} (${p.paramEn})` : value
                }}
              />
              {visibleChartParams.map((p, idx) => (
                <Bar
                  key={chartParamKey(p)}
                  dataKey={p.paramEn}
                  fill={LINE_COLORS[idx % LINE_COLORS.length]}
                  name={p.paramEn}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        )
      case '热力图':
        return (
          <div className="dv-heatmap-wrap">
            {visibleChartParams.map((p) => (
              <div key={chartParamKey(p)} className="dv-heatmap-param">
                <div className="dv-heatmap-param-name">
                  {p.paramCn} ({p.paramEn})
                </div>
                <div className="dv-heatmap">
                  {displayData.slice(0, 20).map((d, i) => (
                    <div
                      key={i}
                      className="dv-heatmap-cell"
                      style={{
                        background: `rgba(24, 144, 255, ${(d[p.paramEn] ?? 0) / 100})`,
                      }}
                      title={`${d.label}: ${(d[p.paramEn] ?? 0).toFixed(1)}`}
                    >
                      {(d[p.paramEn] ?? 0).toFixed(0)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="dv-page">
      <div className="dv-header">
        <div className="dv-time-range">
          {timeline
            ? `${fmtDateTime(
                timeline.mode === 'aircraft' ? (aircraftRange.start ?? timeline.headerStart) : timeline.headerStart
              )} 至 ${fmtDateTime(
                timeline.mode === 'aircraft' ? (aircraftRange.end ?? timeline.headerEnd) : timeline.headerEnd
              )}`
            : '—'}
        </div>
        {isAircraftEntry && (
          <div className="dv-time-range-actions" aria-label="时间范围选择">
            <label className="dv-time-range-field">
              <span>开始</span>
              <input
                type="datetime-local"
                value={toDateTimeLocalValue(aircraftRange.start)}
                min={timeline ? toDateTimeLocalValue(timeline.playbackStart) : undefined}
                max={timeline ? toDateTimeLocalValue(addMinutes(timeline.playbackEnd, -1)) : undefined}
                onChange={(e) => {
                  if (!timeline) return
                  const nextStart = parseDateTimeLocalValue(e.target.value)
                  if (!nextStart) return
                  setAircraftRange((prev) => {
                    const rawEnd = prev.end instanceof Date ? prev.end : timeline.playbackEnd
                    const clampedStart = clampDate(nextStart, timeline.playbackStart, addMinutes(timeline.playbackEnd, -1))
                    let end = rawEnd
                    if (end.getTime() <= clampedStart.getTime()) end = addMinutes(clampedStart, 5)
                    if (diffMinutes(clampedStart, end) > MAX_AIRCRAFT_RANGE_MIN) end = addMinutes(clampedStart, MAX_AIRCRAFT_RANGE_MIN)
                    end = clampDate(end, addMinutes(clampedStart, 1), timeline.playbackEnd)
                    return { start: clampedStart, end }
                  })
                }}
              />
            </label>
            <label className="dv-time-range-field">
              <span>结束</span>
              <input
                type="datetime-local"
                value={toDateTimeLocalValue(aircraftRange.end)}
                min={timeline ? toDateTimeLocalValue(addMinutes(timeline.playbackStart, 1)) : undefined}
                max={timeline ? toDateTimeLocalValue(timeline.playbackEnd) : undefined}
                onChange={(e) => {
                  if (!timeline) return
                  const nextEnd = parseDateTimeLocalValue(e.target.value)
                  if (!nextEnd) return
                  setAircraftRange((prev) => {
                    const rawStart = prev.start instanceof Date ? prev.start : addMinutes(timeline.playbackEnd, -DEFAULT_AIRCRAFT_RANGE_MIN)
                    const clampedEnd = clampDate(nextEnd, addMinutes(timeline.playbackStart, 1), timeline.playbackEnd)
                    let start = rawStart
                    if (clampedEnd.getTime() <= start.getTime()) start = addMinutes(clampedEnd, -5)
                    if (diffMinutes(start, clampedEnd) > MAX_AIRCRAFT_RANGE_MIN) start = addMinutes(clampedEnd, -MAX_AIRCRAFT_RANGE_MIN)
                    start = clampDate(start, timeline.playbackStart, addMinutes(clampedEnd, -1))
                    return { start, end: clampedEnd }
                  })
                }}
              />
            </label>
            {aircraftRangeError ? <span className="dv-time-range-error">{aircraftRangeError}</span> : null}
          </div>
        )}
      </div>

      <div className="dv-flight-info">
        <div className="dv-flight-info-main">
          {currentFlight ? (
            <>
              <span className="dv-flight-info-label">当前航班：</span>
              <span>{currentFlight.flightNo}</span>
              <span className="dv-flight-info-sep">|</span>
              <span>机号 {currentFlight.tailNo || currentFlight.aircraftNo}</span>
              <span className="dv-flight-info-sep">|</span>
              <span>机型 {currentFlight.model || '-'}</span>
              <span className="dv-flight-info-sep">|</span>
              <span>{(currentFlight.depStn || currentFlight.depAirport)} → {currentFlight.arrStn || currentFlight.arrAirport}</span>
              <span className="dv-flight-info-sep">|</span>
              <span>{currentFlight.date || (timeline ? fmtDateTime(timeline.headerStart).slice(0, 10) : '—')}</span>
              <button
                type="button"
                className="dv-icon-btn dv-flight-select-btn"
                onClick={() => setShowFlightModal(true)}
                title="选择航班"
              >
                🔄
              </button>
            </>
          ) : (
            <span className="dv-flight-info-label">当前航班：未选择</span>
          )}
        </div>
        {currentFlight && flightDecodeMeta && (
          <div className="dv-flight-info-decode" aria-label="当前航班译码版本">
            <span className="dv-flight-info-decode-item">
              <span className="dv-flight-info-decode-k">译码库名称</span>
              <span className="dv-flight-info-decode-v">{flightDecodeMeta.libraryName}</span>
            </span>
            <span className="dv-flight-info-decode-sep" aria-hidden>|</span>
            <span className="dv-flight-info-decode-item">
              <span className="dv-flight-info-decode-k">版本号</span>
              <span className="dv-flight-info-decode-v">{flightDecodeMeta.version}</span>
            </span>
            <span className="dv-flight-info-decode-sep" aria-hidden>|</span>
            <span className="dv-flight-info-decode-item">
              <span className="dv-flight-info-decode-k">引擎类型</span>
              <span className="dv-flight-info-decode-v">{flightDecodeMeta.engine}</span>
            </span>
          </div>
        )}
      </div>

      <div className="dv-view-tabs">
        <button
          type="button"
          className={`dv-view-tab ${activeView === 'charts' ? 'active' : ''}`}
          onClick={() => setActiveView('charts')}
        >
          曲线数据
        </button>
        <button
          type="button"
          className={`dv-view-tab ${activeView === 'sd' ? 'active' : ''}`}
          onClick={() => {
            setActiveView('sd')
            if (!currentFlight) setShowFlightModal(true)
          }}
        >
          SD仪表
        </button>
      </div>

      <div className="dv-body">
        {activeView === 'charts' ? (
          <>
            <aside className="dv-sidebar">
              <div className="dv-instrument-list">
                {addedInstruments.length > 0 ? (
                  addedInstruments.map((inst) => {
                    const isExpanded = expandedInstruments.has(inst.instrumentName)
                    return (
                      <div key={inst.instrumentName} className="dv-instrument-section">
                        <button
                          type="button"
                          className={`dv-instrument-header ${activeInstrumentForChart === inst.instrumentName ? 'active' : ''}`}
                          onClick={() => toggleInstrumentExpand(inst.instrumentName)}
                        >
                          <span className="dv-instrument-arrow">{isExpanded ? '▼' : '▶'}</span>
                          <span className="dv-instrument-name">{inst.instrumentName}</span>
                          <button
                            type="button"
                            className="dv-instrument-count dv-instrument-count-btn"
                            title="点击选择该仪表参数"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedInstrument(inst.instrumentName)
                              setShowParamModal(true)
                            }}
                          >
                            {(() => {
                              const total =
                                instruments.find((x) => x.name === inst.instrumentName)?.params?.length ??
                                inst.params.length
                              return `(${inst.params.length}/${total})`
                            })()}
                          </button>
                        </button>
                        {isExpanded && (
                          <div className="dv-instrument-body">
                            {inst.params.map((p) => {
                              const visMap = chartParamVisibilityByInstrument[inst.instrumentName] || {}
                              const checked = visMap[chartParamKey(p)] !== false
                              return (
                                <label
                                  key={chartParamKey(p)}
                                  className="dv-param-item dv-param-item--with-check"
                                >
                                  <input
                                    type="checkbox"
                                    className="dv-param-check"
                                    checked={checked}
                                    onChange={() => toggleChartParamVisibility(inst.instrumentName, p)}
                                  />
                                  <span className="dv-param-item-text">
                                    <span className="dv-param-item-name">{p.paramCn}</span>
                                    <span className="dv-param-item-en">{p.paramEn}</span>
                                  </span>
                                </label>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })
                ) : (
                  <div className="dv-no-data">暂无数据</div>
                )}
              </div>
              <button
                type="button"
                className="dv-add-param"
                onClick={() => setShowParamModal(true)}
              >
                添加仪表及参数
              </button>
            </aside>

            <main className="dv-main">
              <div className="dv-chart-tabs">
                {CHART_TYPES.map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    className={`dv-chart-tab ${chartType === i ? 'active' : ''}`}
                    onClick={() => setChartType(i)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="dv-chart-area">
                {renderChart()}
              </div>
              {renderPlaybackSection()}
          <div className="dv-param-table-section">
            <div className="dv-param-table-header">
              参数值明细（每秒）
            </div>
            <div className="dv-param-table-wrap">
              {activeInstrument?.params?.length > 0 ? (
                <table className="dv-param-table">
                  <thead>
                    <tr>
                      <th>时间</th>
                      {visibleChartParams.length > 0 ? (
                        visibleChartParams.map((p) => (
                          <th key={chartParamKey(p)} title={p.paramEn}>
                            {p.paramCn}
                          </th>
                        ))
                      ) : (
                        <th className="dv-param-table-empty-hint">（未勾选参数）</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleChartParams.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="dv-param-table-empty">
                          请在左侧勾选参数后查看每秒数值
                        </td>
                      </tr>
                    ) : (
                      tableData.map((row, i) => (
                        <tr key={i}>
                          <td className="dv-param-table-time">{row.label}</td>
                          {visibleChartParams.map((p) => (
                            <td key={chartParamKey(p)}>{row[p.paramEn] ?? '-'}</td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="dv-param-table-empty">
                  请从左侧选择仪表查看参数值
                </div>
              )}
            </div>
          </div>
            </main>
          </>
        ) : (
          <main ref={sdMainRef} className="dv-main dv-main-sd" style={{ width: '100%' }}>
            {currentFlight ? (
              <>
                <SDInstrumentRestoration
                  embedded
                  playbackNow={playbackNow}
                  playbackProgressMin={progressTime}
                />
                <div className="dv-playback-dock" style={sdDockStyle || undefined}>
                  {renderPlaybackSection({ docked: true, minimized: sdPlaybackMinimized })}
                </div>
              </>
            ) : (
              <div className="dv-chart-placeholder" style={{ margin: 16 }}>
                请先选择一个航班，再查看 SD 仪表。
              </div>
            )}
          </main>
        )}
      </div>

      {showFlightModal && (
        <div className="dv-modal-overlay" onClick={() => setShowFlightModal(false)}>
          <div className="dv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dv-modal-header">
              <h3>选择航班</h3>
              <button
                type="button"
                className="dv-modal-close"
                onClick={() => setShowFlightModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="dv-modal-tabs">
              <button
                type="button"
                className={`dv-tab ${activeTab === 'flightNo' ? 'active' : ''}`}
                onClick={() => setActiveTab('flightNo')}
              >
                按航班号
              </button>
              <button
                type="button"
                className={`dv-tab ${activeTab === 'aircraftNo' ? 'active' : ''}`}
                onClick={() => setActiveTab('aircraftNo')}
              >
                按飞机号
              </button>
            </div>
            <div className="dv-modal-content">
              {activeTab === 'flightNo' ? (
                <>
                  <div className="dv-modal-filters">
                    <div className="dv-filter-group">
                      <label>航班号</label>
                      <input
                        type="text"
                        placeholder="请输入"
                        value={flightFilters.flightNo}
                        onChange={(e) =>
                          setFlightFilters({ ...flightFilters, flightNo: e.target.value })
                        }
                      />
                    </div>
                    <div className="dv-filter-group">
                      <label>飞机号</label>
                      <input
                        type="text"
                        placeholder="请输入"
                        value={flightFilters.aircraftNo}
                        onChange={(e) =>
                          setFlightFilters({ ...flightFilters, aircraftNo: e.target.value })
                        }
                      />
                    </div>
                    <div className="dv-filter-group">
                      <label>日期</label>
                      <input
                        type="date"
                        value={flightFilters.date}
                        onChange={(e) =>
                          setFlightFilters({ ...flightFilters, date: e.target.value })
                        }
                      />
                    </div>
                    <button type="button" className="dv-query-btn" onClick={handleQueryFlights}>
                      查询
                    </button>
                  </div>
                  <div className="dv-flight-table-wrap">
                    <table className="dv-flight-table">
                      <thead>
                        <tr>
                          <th style={{ width: 40 }} />
                          <th>飞机号</th>
                          <th>航班号</th>
                          <th>起飞机场</th>
                          <th>降落机场</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedFlights.map((f) => (
                          <tr
                            key={f.id}
                            className={selectedFlight?.id === f.id ? 'selected' : ''}
                            onClick={() => setSelectedFlight(f)}
                          >
                            <td>
                              <input
                                type="radio"
                                name="flight"
                                checked={selectedFlight?.id === f.id}
                                onChange={() => setSelectedFlight(f)}
                              />
                            </td>
                            <td>{f.aircraftNo}</td>
                            <td>{f.flightNo}</td>
                            <td>{f.depAirport}</td>
                            <td>{f.arrAirport}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <>
                  <div className="dv-modal-filters">
                    <div className="dv-filter-group">
                      <label>飞机号</label>
                      <input
                        type="text"
                        placeholder="请输入"
                        value={aircraftSearch}
                        onChange={(e) => setAircraftSearch(e.target.value)}
                      />
                    </div>
                    <button type="button" className="dv-query-btn">
                      查询
                    </button>
                  </div>
                  <div className="dv-aircraft-grid">
                    {paginatedAircraft.map((a) => (
                      <label
                        key={a}
                        className={`dv-aircraft-card ${selectedAircraft === a ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="aircraft"
                          value={a}
                          checked={selectedAircraft === a}
                          onChange={() => setSelectedAircraft(a)}
                        />
                        <span>{a}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="dv-modal-footer">
              <div className="dv-pagination">
                <span className="dv-pagination-info">共 {totalItems} 条</span>
                <div className="dv-pagination-controls">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                  >
                    ‹
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p >= currentPage - 2 && p <= currentPage + 2)
                    .map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={currentPage === p ? 'active' : ''}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    ›
                  </button>
                </div>
                <select defaultValue="10">
                  <option value="10">10条/页</option>
                  <option value="20">20条/页</option>
                  <option value="50">50条/页</option>
                </select>
              </div>
              <div className="dv-modal-actions">
                <button
                  type="button"
                  className="dv-btn dv-btn-default"
                  onClick={() => setShowFlightModal(false)}
                >
                  关闭
                </button>
                <button
                  type="button"
                  className="dv-btn dv-btn-primary"
                  onClick={handleConfirmFlight}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showParamModal && (
        <div className="dv-modal-overlay" onClick={() => setShowParamModal(false)}>
          <div className="dv-modal dv-modal-param" onClick={(e) => e.stopPropagation()}>
            <div className="dv-modal-header">
              <h3>添加仪表及参数</h3>
              <button
                type="button"
                className="dv-modal-close"
                onClick={() => setShowParamModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="dv-modal-content">
              <div className="dv-param-step">
                <label>1. 选择仪表名称</label>
                <select
                  value={selectedInstrument}
                  onChange={(e) => {
                    setSelectedInstrument(e.target.value)
                    setSelectedParams([])
                  }}
                >
                  <option value="">请选择仪表</option>
                  {instruments.map((i) => (
                    <option key={i.name} value={i.name}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </div>
              {selectedInstrument && (
                <div className="dv-param-step">
                  <label>2. 选择参数（含中文/英文名称）</label>
                  <div className="dv-modal-filters">
                    <div className="dv-filter-group">
                      <label>参数</label>
                      <input
                        type="text"
                        placeholder="参数英文名"
                        value={paramSearch.code}
                        onChange={(e) =>
                          setParamSearch({ ...paramSearch, code: e.target.value })
                        }
                      />
                    </div>
                    <div className="dv-filter-group">
                      <label>中文名</label>
                      <input
                        type="text"
                        placeholder="请输入"
                        value={paramSearch.cn}
                        onChange={(e) =>
                          setParamSearch({ ...paramSearch, cn: e.target.value })
                        }
                      />
                    </div>
                    <button type="button" className="dv-query-btn">
                      查询
                    </button>
                  </div>
                  <div className="dv-param-pagination">
                    <span>共 {filteredParams.length} 条</span>
                    <div className="dv-pagination-controls">
                      <button
                        type="button"
                        disabled={paramCurrentPage <= 1}
                        onClick={() => setParamCurrentPage((p) => p - 1)}
                      >
                        ‹
                      </button>
                      {Array.from({ length: paramTotalPages }, (_, i) => i + 1)
                        .filter((p) => p >= paramCurrentPage - 2 && p <= paramCurrentPage + 2)
                        .map((p) => (
                          <button
                            key={p}
                            type="button"
                            className={paramCurrentPage === p ? 'active' : ''}
                            onClick={() => setParamCurrentPage(p)}
                          >
                            {p}
                          </button>
                        ))}
                      <button
                        type="button"
                        disabled={paramCurrentPage >= paramTotalPages}
                        onClick={() => setParamCurrentPage((p) => p + 1)}
                      >
                        ›
                      </button>
                    </div>
                  </div>
                  <div className="dv-param-cards">
                    {displayedParams.map((p) => {
                      const isSelected = selectedParams.some(
                        (s) => s.paramEn === p.paramEn && s.paramCn === p.paramCn
                      )
                      return (
                        <div
                          key={`${p.paramEn}_${p.paramCn}`}
                          className={`dv-param-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleParam(p)}
                        >
                          <div className="dv-param-card-en">{p.paramEn}</div>
                          <div className="dv-param-card-cn">{p.paramCn}</div>
                          {isSelected && <span className="dv-param-card-check">✓</span>}
                        </div>
                      )
                    })}
                  </div>
                  {selectedParams.length > 0 && (
                    <div className="dv-selected-params">
                      <label>选中参数:</label>
                      <div className="dv-selected-tags">
                        {selectedParams.map((p) => (
                          <span
                            key={`${p.paramEn}_${p.paramCn}`}
                            className="dv-selected-tag"
                            onClick={() => removeParam(p)}
                          >
                            {p.paramEn} ×
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="dv-modal-footer">
              <div className="dv-modal-actions">
                <button
                  type="button"
                  className="dv-btn dv-btn-default"
                  onClick={() => setShowParamModal(false)}
                >
                  关闭
                </button>
                <button
                  type="button"
                  className="dv-btn dv-btn-primary"
                  onClick={handleAddParamConfirm}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
