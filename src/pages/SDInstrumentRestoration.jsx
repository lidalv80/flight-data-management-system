import { useState, useEffect, useMemo } from 'react'
import EngineSDDisplay from '../components/sd/EngineSDDisplay'
import BleedSDDisplay from '../components/sd/BleedSDDisplay'
import FuelSDDisplay from '../components/sd/FuelSDDisplay'
import ElecSDDisplay from '../components/sd/ElecSDDisplay'
import HydSDDisplay from '../components/sd/HydSDDisplay'
import ApuSDDisplay from '../components/sd/ApuSDDisplay'
import CondSDDisplay from '../components/sd/CondSDDisplay'
import DoorOxySDDisplay from '../components/sd/DoorOxySDDisplay'
import WheelSDDisplay from '../components/sd/WheelSDDisplay'
import FctlSDDisplay from '../components/sd/FctlSDDisplay'
import CabPressSDDisplay from '../components/sd/CabPressSDDisplay'
import { buildEngineViewModel, createDemoEngineInput } from '../sd/engine'
import { buildBleedViewModel, createDemoBleedInput } from '../sd/bleed'
import { buildFuelViewModel, createDemoFuelInput } from '../sd/fuel'
import { buildElecViewModel, createDemoElecInput } from '../sd/elec'
import { buildHydViewModel, createDemoHydInput } from '../sd/hyd'
import { buildApuViewModel, createDemoApuInput } from '../sd/apu'
import { buildCondViewModel, createDemoCondInput } from '../sd/cond'
import { buildDoorOxyViewModel, createDemoDoorOxyInput } from '../sd/doorOxy'
import { buildWheelViewModel, createDemoWheelInput } from '../sd/wheel'
import { buildFctlViewModel, createDemoFctlInput } from '../sd/fctl'
import { buildCabPressViewModel, createDemoCabPressInput } from '../sd/cabPress'
import './SDInstrumentRestoration.css'
import { SD_REFERENCE_FILE_BY_ID as INSTRUMENT_IMAGE_MAP } from '../sd/sdReferenceConfig.js'

const SD_INSTRUMENTS = [
  { id: 'ENGINE', name: 'ENGINE', label: '发动机' },
  { id: 'BLEED', name: 'BLEED', label: '引气' },
  { id: 'CAB_PRESS', name: 'CAB PRESS', label: '座舱增压' },
  { id: 'ELEC', name: 'ELEC', label: '电源' },
  { id: 'HYD', name: 'HYD', label: '液压' },
  { id: 'FUEL', name: 'FUEL', label: '燃油' },
  { id: 'APU', name: 'APU', label: '辅助动力装置' },
  { id: 'COND', name: 'COND', label: '空调' },
  { id: 'DOOR_OXY', name: 'DOOR/OXY', label: '舱门氧气' },
  { id: 'WHEEL', name: 'WHEEL', label: '起落架/轮' },
  { id: 'F_CTL', name: 'F/CTL', label: '飞行操纵' },
]

const REFRESH_OPTIONS = [
  { value: 500, label: '0.5 秒' },
  { value: 1000, label: '1 秒' },
  { value: 2000, label: '2 秒' },
  { value: 5000, label: '5 秒' },
]

const MOCK_SD_BASE = (import.meta.env.VITE_SD_MOCK_API || '').replace(/\/$/, '')

function pad2(n) {
  return String(n).padStart(2, '0')
}

function applyPlaybackToInput(input, progressMin, playbackNow) {
  if (!input || typeof input !== 'object') return input
  const t = Number(progressMin) || 0
  const wiggle = (base, amp = 1, periodMin = 60) => {
    const rad = (t / periodMin) * Math.PI * 2
    return base + Math.sin(rad) * amp
  }

  const next = { ...input }
  if (input.params && typeof input.params === 'object') {
    const out = {}
    const keys = Object.keys(input.params)
    keys.forEach((k, idx) => {
      const s = input.params[k]
      if (!s || typeof s !== 'object') {
        out[k] = s
        return
      }
      const v = typeof s.value === 'number' ? s.value : Number(s.value)
      if (Number.isFinite(v)) {
        const amp = Math.max(0.1, Math.min(5, Math.abs(v) * 0.02))
        const period = 30 + (idx % 5) * 15
        out[k] = { ...s, value: Number(wiggle(v, amp, period).toFixed(2)) }
      } else {
        out[k] = s
      }
    })
    next.params = out
  }

  if (playbackNow instanceof Date && !Number.isNaN(playbackNow.getTime())) {
    const footer = { ...(input.footer || {}) }
    footer.utcText = `${pad2(playbackNow.getHours())} H ${pad2(playbackNow.getMinutes())}`
    next.footer = footer
  }
  return next
}

export default function SDInstrumentRestoration({
  embedded = false,
  playbackNow = null,
  playbackProgressMin = null,
}) {
  const [selectedIds, setSelectedIds] = useState(new Set(['ENGINE', 'FUEL', 'BLEED']))
  const [refreshInterval, setRefreshInterval] = useState(1000)
  const [refreshTick, setRefreshTick] = useState(0)
  const [engineMockInput, setEngineMockInput] = useState(null)
  const [bleedMockInput, setBleedMockInput] = useState(null)
  const [fuelMockInput, setFuelMockInput] = useState(null)
  const [elecMockInput, setElecMockInput] = useState(null)
  const [hydMockInput, setHydMockInput] = useState(null)
  const [apuMockInput, setApuMockInput] = useState(null)
  const [condMockInput, setCondMockInput] = useState(null)
  const [doorOxyMockInput, setDoorOxyMockInput] = useState(null)
  const [wheelMockInput, setWheelMockInput] = useState(null)
  const [fctlMockInput, setFctlMockInput] = useState(null)
  const [cabPressMockInput, setCabPressMockInput] = useState(null)
  const [mockSdStatus, setMockSdStatus] = useState(() => (MOCK_SD_BASE ? 'pending' : 'off'))

  useEffect(() => {
    if (embedded && playbackNow) return
    if (!MOCK_SD_BASE) return
    let cancelled = false
    async function pull() {
      try {
        const merged = await fetch(`${MOCK_SD_BASE}/api/sd-snapshots`)
        if (merged.ok) {
          const data = await merged.json()
          if (!cancelled) {
            setEngineMockInput(data.engine ?? null)
            setBleedMockInput(data.bleed ?? null)
            setFuelMockInput(data.fuel ?? null)
            setElecMockInput(data.elec ?? null)
            setHydMockInput(data.hyd ?? null)
            setApuMockInput(data.apu ?? null)
            setCondMockInput(data.cond ?? null)
            setDoorOxyMockInput(data.doorOxy ?? null)
            setWheelMockInput(data.wheel ?? null)
            setFctlMockInput(data.fctl ?? null)
            setCabPressMockInput(data.cabPress ?? null)
            setMockSdStatus('ok')
          }
          return
        }
        const r = await fetch(`${MOCK_SD_BASE}/api/engine-snapshot`)
        if (!r.ok) throw new Error(String(r.status))
        const eng = await r.json()
        if (!cancelled) {
          setEngineMockInput(eng)
          setBleedMockInput(null)
          setFuelMockInput(null)
          setElecMockInput(null)
          setHydMockInput(null)
          setApuMockInput(null)
          setCondMockInput(null)
          setDoorOxyMockInput(null)
          setWheelMockInput(null)
          setFctlMockInput(null)
          setCabPressMockInput(null)
          setMockSdStatus('ok')
        }
      } catch {
        if (!cancelled) setMockSdStatus('error')
      }
    }
    pull()
    const id = setInterval(pull, refreshInterval)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [refreshInterval, embedded, playbackNow])

  useEffect(() => {
    if (embedded && playbackNow) return
    if (selectedIds.size === 0) return
    const timer = setInterval(() => {
      setRefreshTick((t) => t + 1)
    }, refreshInterval)
    return () => clearInterval(timer)
  }, [selectedIds.size, refreshInterval, embedded, playbackNow])

  const toggleInstrument = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAll = () => setSelectedIds(new Set(SD_INSTRUMENTS.map((i) => i.id)))
  const clearAll = () => setSelectedIds(new Set())

  const selectedInstruments = SD_INSTRUMENTS.filter((i) => selectedIds.has(i.id))
  const playbackKey = playbackNow ? playbackNow.getTime() : refreshTick

  return (
    <div className={`sd-page ${embedded ? 'sd-page--embedded' : ''}`}>
      <div className="sd-controls">
        <div className="sd-control-group">
          <label>仪表选择</label>
          <div className="sd-instrument-checkboxes">
            {SD_INSTRUMENTS.map((inst) => (
              <label key={inst.id} className="sd-check-item">
                <input
                  type="checkbox"
                  checked={selectedIds.has(inst.id)}
                  onChange={() => toggleInstrument(inst.id)}
                />
                <span>{inst.name} ({inst.label})</span>
              </label>
            ))}
          </div>
          <div className="sd-select-actions">
            <button type="button" className="sd-btn" onClick={selectAll}>
              全选
            </button>
            <button type="button" className="sd-btn" onClick={clearAll}>
              清空
            </button>
          </div>
        </div>
        <div className="sd-control-group">
          <label>刷新频率</label>
          <select
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(Number(e.target.value))}
            className="sd-refresh-select"
          >
            {REFRESH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {MOCK_SD_BASE ? (
          <div className="sd-control-group sd-mock-hint">
            <label>模拟服务端（全 SD 快照）</label>
            <span className={`sd-mock-pill sd-mock-pill--${mockSdStatus}`}>
              {mockSdStatus === 'pending' && '连接中…'}
              {mockSdStatus === 'ok' && `已连接 ${MOCK_SD_BASE}`}
              {mockSdStatus === 'error' && '不可用（已回退本地演示）'}
            </span>
            <span className="sd-mock-tip">请先运行终端命令：npm run mock:sd</span>
          </div>
        ) : null}
      </div>

      {selectedInstruments.length === 0 ? (
        <div className="sd-empty">请至少选择一个仪表进行显示</div>
      ) : (
        <div
          className="sd-grid"
          style={{
            gridTemplateColumns: 'repeat(3, 1fr)',
          }}
        >
          {selectedInstruments.map((inst) => (
            <SDInstrumentPanel
              key={inst.id}
              instrument={inst}
              refreshTick={playbackKey}
              playbackNow={playbackNow}
              playbackProgressMin={playbackProgressMin}
              engineMockInput={engineMockInput}
              bleedMockInput={bleedMockInput}
              fuelMockInput={fuelMockInput}
              elecMockInput={elecMockInput}
              hydMockInput={hydMockInput}
              apuMockInput={apuMockInput}
              condMockInput={condMockInput}
              doorOxyMockInput={doorOxyMockInput}
              wheelMockInput={wheelMockInput}
              fctlMockInput={fctlMockInput}
              cabPressMockInput={cabPressMockInput}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function SDInstrumentPanel({
  instrument,
  refreshTick,
  playbackNow,
  playbackProgressMin,
  engineMockInput,
  bleedMockInput,
  fuelMockInput,
  elecMockInput,
  hydMockInput,
  apuMockInput,
  condMockInput,
  doorOxyMockInput,
  wheelMockInput,
  fctlMockInput,
  cabPressMockInput,
}) {
  const imageSrc = INSTRUMENT_IMAGE_MAP[instrument.id]
    ? `/sd/${INSTRUMENT_IMAGE_MAP[instrument.id]}`
    : null

  const engineViewModel = useMemo(() => {
    if (instrument.id !== 'ENGINE') return null
    const base = engineMockInput ?? createDemoEngineInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildEngineViewModel(tuned)
  }, [instrument.id, engineMockInput, refreshTick, playbackNow, playbackProgressMin])

  const bleedViewModel = useMemo(() => {
    if (instrument.id !== 'BLEED') return null
    const base = bleedMockInput ?? createDemoBleedInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildBleedViewModel(tuned)
  }, [instrument.id, bleedMockInput, refreshTick, playbackNow, playbackProgressMin])

  const fuelViewModel = useMemo(() => {
    if (instrument.id !== 'FUEL') return null
    const base = fuelMockInput ?? createDemoFuelInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildFuelViewModel(tuned)
  }, [instrument.id, fuelMockInput, refreshTick, playbackNow, playbackProgressMin])

  const elecViewModel = useMemo(() => {
    if (instrument.id !== 'ELEC') return null
    const base = elecMockInput ?? createDemoElecInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildElecViewModel(tuned)
  }, [instrument.id, elecMockInput, refreshTick, playbackNow, playbackProgressMin])

  const hydViewModel = useMemo(() => {
    if (instrument.id !== 'HYD') return null
    const base = hydMockInput ?? createDemoHydInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildHydViewModel(tuned)
  }, [instrument.id, hydMockInput, refreshTick, playbackNow, playbackProgressMin])

  const apuViewModel = useMemo(() => {
    if (instrument.id !== 'APU') return null
    const base = apuMockInput ?? createDemoApuInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildApuViewModel(tuned)
  }, [instrument.id, apuMockInput, refreshTick, playbackNow, playbackProgressMin])

  const condViewModel = useMemo(() => {
    if (instrument.id !== 'COND') return null
    const base = condMockInput ?? createDemoCondInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildCondViewModel(tuned)
  }, [instrument.id, condMockInput, refreshTick, playbackNow, playbackProgressMin])

  const doorOxyViewModel = useMemo(() => {
    if (instrument.id !== 'DOOR_OXY') return null
    const base = doorOxyMockInput ?? createDemoDoorOxyInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildDoorOxyViewModel(tuned)
  }, [instrument.id, doorOxyMockInput, refreshTick, playbackNow, playbackProgressMin])

  const wheelViewModel = useMemo(() => {
    if (instrument.id !== 'WHEEL') return null
    const base = wheelMockInput ?? createDemoWheelInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildWheelViewModel(tuned)
  }, [instrument.id, wheelMockInput, refreshTick, playbackNow, playbackProgressMin])

  const fctlViewModel = useMemo(() => {
    if (instrument.id !== 'F_CTL') return null
    const base = fctlMockInput ?? createDemoFctlInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildFctlViewModel(tuned)
  }, [instrument.id, fctlMockInput, refreshTick, playbackNow, playbackProgressMin])

  const cabPressViewModel = useMemo(() => {
    if (instrument.id !== 'CAB_PRESS') return null
    const base = cabPressMockInput ?? createDemoCabPressInput()
    const tuned = playbackNow ? applyPlaybackToInput(base, playbackProgressMin, playbackNow) : base
    return buildCabPressViewModel(tuned)
  }, [instrument.id, cabPressMockInput, refreshTick, playbackNow, playbackProgressMin])

  if (instrument.id === 'ENGINE') {
    return (
      <div className="sd-panel sd-panel--engine-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--engine-sd">
          <EngineSDDisplay className="shadow-inner shadow-black/40" viewModel={engineViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'CAB_PRESS') {
    return (
      <div className="sd-panel sd-panel--cab-press-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--cab-press-sd">
          <CabPressSDDisplay className="shadow-inner shadow-black/40" viewModel={cabPressViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'BLEED') {
    return (
      <div className="sd-panel sd-panel--bleed-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--bleed-sd">
          <BleedSDDisplay className="shadow-inner shadow-black/40" viewModel={bleedViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'FUEL') {
    return (
      <div className="sd-panel sd-panel--fuel-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--fuel-sd">
          <FuelSDDisplay className="shadow-inner shadow-black/40" viewModel={fuelViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'ELEC') {
    return (
      <div className="sd-panel sd-panel--elec-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--elec-sd">
          <ElecSDDisplay className="shadow-inner shadow-black/40" viewModel={elecViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'HYD') {
    return (
      <div className="sd-panel sd-panel--hyd-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--hyd-sd">
          <HydSDDisplay className="shadow-inner shadow-black/40" viewModel={hydViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'APU') {
    return (
      <div className="sd-panel sd-panel--apu-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--apu-sd">
          <ApuSDDisplay className="shadow-inner shadow-black/40" viewModel={apuViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'COND') {
    return (
      <div className="sd-panel sd-panel--cond-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--cond-sd">
          <CondSDDisplay className="shadow-inner shadow-black/40" viewModel={condViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'DOOR_OXY') {
    return (
      <div className="sd-panel sd-panel--door-oxy-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--door-oxy-sd">
          <DoorOxySDDisplay className="shadow-inner shadow-black/40" viewModel={doorOxyViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'WHEEL') {
    return (
      <div className="sd-panel sd-panel--wheel-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--wheel-sd">
          <WheelSDDisplay className="shadow-inner shadow-black/40" viewModel={wheelViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  if (instrument.id === 'F_CTL') {
    return (
      <div className="sd-panel sd-panel--fctl-sd">
        <div className="sd-panel-header">
          <span className="sd-panel-title">{instrument.name}</span>
          <span className="sd-panel-subtitle">{instrument.label}</span>
        </div>
        <div className="sd-panel-body sd-panel-body--fctl-sd">
          <FctlSDDisplay className="shadow-inner shadow-black/40" viewModel={fctlViewModel} />
          <span className="sr-only">刷新计数 {refreshTick}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="sd-panel">
      <div className="sd-panel-header">
        <span className="sd-panel-title">{instrument.name}</span>
        <span className="sd-panel-subtitle">{instrument.label}</span>
      </div>
      <div className="sd-panel-body">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={`SD ${instrument.name} - ${instrument.label}`}
            className="sd-panel-img"
          />
        ) : (
          <div className="sd-panel-placeholder visible">
            <span className="sd-placeholder-icon">📟</span>
            <span className="sd-placeholder-text">SD {instrument.name}</span>
            <span className="sd-placeholder-hint">仪表显示区域</span>
            <span className="sd-placeholder-tick">刷新 #{refreshTick}</span>
          </div>
        )}
      </div>
    </div>
  )
}
