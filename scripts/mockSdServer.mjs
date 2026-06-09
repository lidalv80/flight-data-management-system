/**
 * 模拟 SD 数据源：HTTP GET /api/engine-snapshot
 * 与前端 buildEngineViewModel 输入结构一致（params + timers + footer）。
 *
 * 启动：npm run mock:sd
 * 默认端口：4010（与 .env.development 中 VITE_SD_MOCK_API 一致）
 */
import http from 'http'

const PREFERRED_PORT = Number(process.env.MOCK_SD_PORT || 4010)
/** 起始端口被占用时顺延尝试次数（含首端口） */
const PORT_FALLBACK_ATTEMPTS = Number(process.env.MOCK_SD_PORT_TRIES || 15)

let seq = 0

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n))
}

/** 生成与 `buildEngineViewModel` 输入一致的一份快照（可单测引用） */
export function buildMockEngineSnapshot(tick) {
  const t = tick
  const fuelPhase = t % 40

  const s04valid = fuelPhase < 34
  const flow1LongInvalid = fuelPhase >= 34 && fuelPhase < 37

  const oilQtBase = 10 + 6 * Math.sin(t / 3)
  const oilQtL = clamp(oilQtBase + Math.sin(t / 2), 0.2, 23)
  const oilQtR = clamp(oilQtBase + Math.cos(t / 2.5), 0.2, 23)

  const psiL = clamp(20 + 8 * Math.sin(t / 4), 5, 95)
  const psiR = clamp(22 + 7 * Math.cos(t / 3.8), 5, 95)

  const tempL = clamp(45 + t * 0.15, 40, 145)
  const tempR = clamp(47 + t * 0.12, 40, 142)

  const v1L = clamp(0.3 + 0.08 * (t % 7), 0.2, 6.5)
  const v1R = clamp(0.35 + 0.07 * ((t + 3) % 8), 0.2, 6.5)

  const v2L = clamp(0.7 + 0.06 * (t % 5), 0.2, 5.0)
  const v2R = clamp(0.85 + 0.05 * ((t + 2) % 6), 0.2, 5.0)

  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60

  return {
    params: {
      A01557: { value: 95 + (t % 12) * 8, valid: true },
      A01558: { value: 100 + (t % 10) * 9, valid: true },
      S00004: { value: s04valid ? 400 + (t % 50) : 0, valid: s04valid },
      S00005: { value: 380 + (t % 40), valid: true },
      A02108: { value: oilQtL, valid: true },
      A02110: { value: oilQtR, valid: true },
      A02104: { value: psiL, valid: true },
      A02106: { value: psiR, valid: true },
      A02112: { value: tempL, valid: true },
      A02114: { value: tempR, valid: true },
      A02006: { value: v1L, valid: true },
      A02007: { value: v1R, valid: true },
      A02016: { value: v2L, valid: true },
      A02017: { value: v2R, valid: true },
    },
    timers: {
      fuelFlow1InvalidOver1Min: flow1LongInvalid,
      fuelFlow2InvalidOver1Min: false,
      oilPsiBlinkEng1: psiL > 90 || psiL < 16,
      oilPsiBlinkEng2: psiR > 90 || psiR < 16,
      oilTempBlinkEng1: tempL > 140,
      oilTempBlinkEng2: tempR > 140,
    },
    footer: {
      tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
      satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
      utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
      gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
    },
  }
}

/** BLEED 页：与 buildBleedViewModel 入参一致 */
export function buildMockBleedSnapshot(t) {
  const wave = Math.sin(t / 2)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  return {
    params: {
      A00958: { value: clamp(22 + wave * 8, 2, 55), valid: true },
      A01234: { value: clamp(21 + Math.cos(t / 2) * 7, 2, 55), valid: true },
      A00959: { value: clamp(105 + (t % 100) * 0.15, 130, 200), valid: true },
      A01235: { value: clamp(148 + wave * 12, 130, 280), valid: true },
      A00895: { value: t % 20 < 14 ? 1 : 0, valid: true },
      A01171: { value: 1, valid: true },
      A00962: { value: 1, valid: true },
      A01238: { value: t % 17 < 12 ? 1 : 0, valid: true },
      A00593: { value: t % 25 < 18 ? 1 : 0, valid: true },
      A02286: { value: t % 40 < 6 ? 1 : 0, valid: true },
      A00105: { value: t % 50 < 28 ? 1 : 0, valid: true },
    },
    timers: {
      precoolOutAmberEng1: t % 30 > 22,
      precoolOutAmberEng2: t % 35 > 28,
    },
    footer: {
      tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
      satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
      utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
      gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
    },
  }
}

const LB_TO_KG = 0.45359237

/** FUEL 页：与 buildFuelViewModel 入参一致（含扩展键 XFQ_*） */
export function buildMockFuelSnapshot(t) {
  const wave = Math.sin(t / 3)
  const wingL = Math.round(4200 + wave * 350)
  const wingR = Math.round(4200 + Math.cos(t / 3) * 350)
  const ctr = t % 45 < 10 ? Math.round(1500 + (t % 8) * 120) : 0
  const totalKg = wingL + wingR + ctr
  const fobLbs = Math.round(totalKg / LB_TO_KG)
  const ff1 = 380 + (t % 22) * 18
  const ff2 = 400 + ((t + 3) % 20) * 16
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const xfeedOpen = t % 28 > 14

  return {
    params: {
      A01557: { value: 95 + (t % 55), valid: true },
      A01558: { value: 125 + (t % 48), valid: true },
      S00004: { value: ff1, valid: true },
      S00005: { value: ff2, valid: true },
      A02687: { value: fobLbs, valid: true },
      A01554: { value: clamp(5 + wave * 6, -35, 45), valid: true },
      A01556: { value: clamp(5 + wave * 6, -35, 45), valid: true },
      A01532: { value: 0, valid: true },
      A01533: { value: 0, valid: true },
      XFQ_WING_L: { value: wingL, valid: true },
      XFQ_CENTER: { value: ctr, valid: true },
      XFQ_WING_R: { value: wingR, valid: true },
      XFQ_INNER_L: { value: 0, valid: true },
      XFQ_INNER_R: { value: 0, valid: true },
      XFQ_PUMP_CTR: { value: ctr > 0 ? 1 : 0, valid: true },
      A01907: { value: 0, valid: true },
      A01908: { value: 1, valid: true },
      A01909: { value: 0, valid: true },
      A01910: { value: 1, valid: true },
      A02387: { value: 0, valid: true },
      A02388: { value: 1, valid: true },
      A02389: { value: 0, valid: true },
      A02390: { value: 1, valid: true },
      A01560: { value: xfeedOpen ? 0 : 1, valid: true },
      A01559: { value: xfeedOpen ? 1 : 0, valid: true },
      A00518: { value: t % 60 > 57 ? 0 : 1, valid: true },
      A00519: { value: 1, valid: true },
    },
    timers: {
      fuelFlow1InvalidOver1Min: t % 50 > 46,
      fuelFlow2InvalidOver1Min: false,
    },
    footer: {
      tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
      satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
      utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
      gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
    },
  }
}

/** ELEC：与 buildElecViewModel 一致 */
export function buildMockElecSnapshot(t) {
  const wave = Math.sin(t / 2)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  return {
    params: {
      XE_BUS_TIE_INVALID: { value: t % 30 > 18 ? 1 : 0, valid: true },
      A00414: { value: 0, valid: true },
      A00419: { value: 0, valid: true },
      A00415: { value: clamp(24 + wave * 2, 22, 29), valid: true },
      A00420: { value: clamp(24 + wave * 2, 22, 29), valid: true },
      A00027: { value: 1, valid: true },
      A00028: { value: 1, valid: true },
      A00616: { value: 1, valid: true },
      A00618: { value: 1, valid: true },
      A00030: { value: 1, valid: true },
      A00621: { value: 1, valid: true },
      A01592: { value: 1, valid: true },
      A01599: { value: 1, valid: true },
      A02690: { value: clamp(28 + wave, 26, 30), valid: true },
      A02689: { value: clamp(60 + (t % 40), 40, 95), valid: true },
      A02692: { value: clamp(28 + wave, 26, 30), valid: true },
      A02691: { value: clamp(42 + ((t + 5) % 35), 35, 80), valid: true },
      A01590: { value: clamp(18 + (t % 12) * 2, 10, 95), valid: true },
      A01593: { value: clamp(113 + Math.round(wave * 4), 110, 118), valid: true },
      A01587: { value: clamp(398 + Math.round(wave * 4), 395, 405), valid: true },
      A01597: { value: clamp(14 + (t % 15), 10, 90), valid: true },
      A01600: { value: clamp(113 + Math.round(wave * 4), 110, 118), valid: true },
      A01595: { value: clamp(398 + Math.round(wave * 4), 395, 405), valid: true },
      A01726: { value: clamp(35 + Math.round(wave * 6), 30, 95), valid: true },
      A01727: { value: clamp(35 + Math.round(Math.cos(t / 2) * 6), 30, 95), valid: true },
    },
    footer: foot,
  }
}

/** HYD：与 buildHydViewModel 一致 */
export function buildMockHydSnapshot(t) {
  const wave = Math.sin(t / 2.5)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const psiBase = 3000 + Math.round(wave * 120)
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  return {
    params: {
      A01658: { value: psiBase, valid: true },
      A00429: { value: psiBase - 20, valid: true },
      A02808: { value: psiBase + 15, valid: true },
      A01656: { value: t % 40 > 35 ? 0 : 1, valid: true },
      A02806: { value: t % 42 > 36 ? 0 : 1, valid: true },
      A02802: { value: t % 25 > 18 ? 1 : 0, valid: true },
      XH_BLUE_ELEC_ON: { value: t % 20 > 6 ? 1 : 0, valid: true },
      A01659: { value: clamp(45 + wave * 8, 35, 58), valid: true },
      A00430: { value: clamp(46 + wave * 7, 36, 58), valid: true },
      A02809: { value: clamp(47 + wave * 6, 36, 58), valid: true },
      A02256: { value: t % 22 > 11 ? 0 : 1, valid: true },
      A02258: { value: t % 20 > 17 ? 0 : 1, valid: true },
      A02287: { value: t % 55 > 50 ? 0 : 1, valid: true },
    },
    footer: foot,
  }
}

/** APU：与 buildApuViewModel 一致 */
export function buildMockApuSnapshot(t) {
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  const bleedBad = t % 35 > 28
  return {
    params: {
      A00307: { value: clamp(98 + Math.sin(t / 4) * 8, 0, 120), valid: !bleedBad },
      A00263: { value: clamp(480 + (t % 60) * 5, 0, 920), valid: !bleedBad },
      A00243: bleedBad
        ? { value: 0, valid: false }
        : { value: clamp(2.2 + Math.sin(t / 3) * 0.3, 1.5, 3.2), valid: true },
      XAPU_BLEED_OPEN: { value: bleedBad ? 0 : 1, valid: true },
      A00256: { value: t % 80 > 78 ? 1 : 0, valid: true },
    },
    footer: foot,
  }
}

/** CAB PRESS：与 buildCabPressViewModel 一致（XCAB_* 扩展键，待附件补业务 ID） */
export function buildMockCabPressSnapshot(t) {
  const wave = Math.sin(t / 4)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  const alt = clamp(4800 + wave * 900 + (t % 18) * 40, 0, 9800)
  const dp = clamp(7.0 + wave * 0.55, 0, 10.2)
  const vs = clamp(-420 * Math.sin(t / 2.8), -2000, 2000)
  const ldgAuto = t % 110 > 95 ? 0 : 1
  return {
    params: {
      XCAB_ALT_FT: { value: alt, valid: true },
      XCAB_DP_PSI: { value: dp, valid: true },
      XCAB_VS_FPM: { value: vs, valid: true },
      XCAB_LDG_AUTO: { value: ldgAuto, valid: true },
      XCAB_LDG_FT: { value: clamp(52 + wave * 35, 0, 14000), valid: true },
      XCAB_OFV_PCT: { value: clamp(38 + wave * 22 + ((t * 3) % 7), 0, 100), valid: true },
    },
    footer: foot,
  }
}

/** COND：与 buildCondViewModel 一致 */
export function buildMockCondSnapshot(t) {
  const wave = Math.sin(t / 3)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  const baseC = 20 + wave * 2
  return {
    params: {
      A00150: { value: clamp(21 + baseC, 18, 28), valid: true },
      A00151: { value: clamp(22 + baseC, 18, 28), valid: true },
      A00149: { value: clamp(22 + baseC * 0.9, 18, 28), valid: true },
      XC_TARGET_CKPT: { value: 20, valid: true },
      XC_TARGET_FWD: { value: 19, valid: true },
      XC_TARGET_AFT: { value: 19, valid: true },
      A02630: { value: clamp(32 + (t % 9) * 3, 10, 90), valid: true },
      A02631: { value: clamp(38 + (t % 7) * 4, 10, 90), valid: true },
      A02629: { value: clamp(36 + (t % 8) * 3, 10, 90), valid: true },
      XCOND_TRIM_CKPT_PCT: { value: clamp(45 + wave * 15, 5, 95), valid: true },
      XCOND_TRIM_FWD_PCT: { value: clamp(50 + wave * 10, 5, 95), valid: true },
      XCOND_TRIM_AFT_PCT: { value: clamp(48 + wave * 12, 5, 95), valid: true },
      A02194: { value: t % 45 > 40 ? 0 : 1, valid: true },
      XC_CARGO_FWD_TEMP: { value: clamp(17 + wave, 15, 22), valid: true },
      XC_CARGO_FWD_TGT: { value: 19, valid: true },
      XC_CARGO_AFT_TEMP: { value: clamp(17 + wave * 0.8, 15, 22), valid: true },
      XC_CARGO_AFT_TGT: { value: 19, valid: true },
      XC_CARGO_FWD_VALVE_OPEN: { value: t % 18 > 3 ? 1 : 0, valid: true },
      XC_CARGO_FWD_LOWER_VALVE_OPEN: { value: 1, valid: true },
      XC_CARGO_AFT_VALVE_OPEN: { value: t % 20 > 4 ? 1 : 0, valid: true },
      XC_CARGO_AFT_LOWER_VALVE_OPEN: { value: 1, valid: true },
    },
    footer: foot,
  }
}

/** DOOR/OXY：与 buildDoorOxyViewModel 一致 */
export function buildMockDoorOxySnapshot(t) {
  const wave = Math.sin(t / 4)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  const openPhase = t % 55
  const lhFwdOpen = openPhase > 48 && openPhase < 53
  const psi = clamp(1100 + wave * 200, 200, 1800)
  return {
    params: {
      A00591: { value: Math.round(psi), valid: true },
      A00590: { value: t % 70 > 66 ? 0 : 1, valid: true },
      A02133: { value: t % 90 > 85 ? 0 : 1, valid: true },
      XDOOR_CKPT_HATCH_CLOSED: { value: lhFwdOpen ? 1 : 0, valid: true },
      A01849: { value: lhFwdOpen ? 1 : 0, valid: true },
      A01850: { value: 1, valid: true },
      A01852: { value: 1, valid: true },
      A02329: { value: 0, valid: true },
      A02330: { value: t % 40 > 36 ? 0 : 1, valid: true },
      A02332: { value: 1, valid: true },
      A01824: { value: 0, valid: true },
      A01825: { value: 1, valid: true },
      A01827: { value: 1, valid: true },
      A02304: { value: 0, valid: true },
      A02305: { value: t % 33 > 30 ? 0 : 1, valid: true },
      A02307: { value: 1, valid: true },
      A01521: { value: 1, valid: true },
      A00093: { value: 1, valid: true },
      A00460: { value: 0, valid: true },
      A01572: { value: 0, valid: true },
      A01833: { value: 0, valid: true },
      A02313: { value: openPhase > 20 && openPhase < 24 ? 1 : 0, valid: true },
      A00092: { value: 0, valid: true },
      A02331: { value: openPhase > 40 && openPhase < 44 ? 1 : 0, valid: true },
      A02306: { value: 0, valid: true },
    },
    footer: foot,
  }
}

/** WHEEL：与 buildWheelViewModel 输入一致 */
export function buildMockWheelSnapshot(t) {
  const wave = Math.sin(t / 4)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  const gearUp = t % 80 > 72 && t % 80 < 78
  const hotBrake = t % 50 > 46
  const temp = (base) => clamp(Math.round(base + wave * 8 + (hotBrake ? 320 : 0)), 0, 1200)
  return {
    params: {
      A00162: { value: t % 100 > 97 ? 1 : 0, valid: true },
      A00164: { value: gearUp ? 0 : 1, valid: true },
      A00376: { value: t % 65 > 62 ? 1 : 0, valid: true },
      A00377: { value: 0, valid: true },
      A00378: { value: t % 40 > 36 ? 1 : 0, valid: true },
      A00379: { value: 0, valid: true },
      A00440: { value: temp(55), valid: true },
      A00441: { value: temp(52), valid: true },
      A00442: { value: temp(58), valid: true },
      A00443: { value: temp(54), valid: true },
      A00455: { value: t % 85 > 82 ? 1 : 0, valid: true },
      A00457: { value: 0, valid: true },
      A01581: { value: gearUp ? 0 : 1, valid: true },
      A01583: { value: gearUp ? 1 : 0, valid: true },
      A01853: { value: 0, valid: true },
      A01855: { value: 0, valid: true },
      A01857: { value: gearUp ? 0 : 1, valid: true },
      A01865: { value: 0, valid: true },
      A01879: { value: 0, valid: true },
      A02052: { value: t % 110 > 107 ? 1 : 0, valid: true },
      A02058: { value: 0, valid: true },
      A02060: { value: gearUp ? 0 : 1, valid: true },
      A02064: { value: 0, valid: true },
      A02068: { value: 0, valid: true },
      A02079: { value: t % 75 > 72 ? 1 : 0, valid: true },
      A02333: { value: 0, valid: true },
      A02335: { value: 0, valid: true },
      A02337: { value: gearUp ? 0 : 1, valid: true },
      A02341: { value: 0, valid: true },
      A02345: { value: 0, valid: true },
      A02359: { value: 0, valid: true },
    },
    footer: foot,
  }
}

/** F/CTL：与 buildFctlViewModel 输入一致 */
export function buildMockFctlSnapshot(t) {
  const wave = Math.sin(t / 3)
  const utcH = (2 + Math.floor(t / 120)) % 24
  const utcM = Math.floor(t / 2) % 60
  const foot = {
    tatText: String(clamp(6 + Math.round(Math.sin(t / 5) * 4), -40, 60)),
    satText: String(clamp(5 + Math.round(Math.cos(t / 5) * 4), -50, 55)),
    utcText: `${String(utcH).padStart(2, '0')} H ${String(utcM).padStart(2, '0')}`,
    gw: t % 60 < 30 ? { mode: 'invalid' } : { mode: 'value', text: String(62000 + (t % 50) * 100) },
  }
  const a = (base) => Math.round(base + wave * 30)
  const sp = (base) => clamp(Math.round(base + wave * 100), -550, 0)
  return {
    params: {
      A00756: { value: t % 90 > 88 ? 1 : 0, valid: true },
      A00760: { value: 0, valid: true },
      A01828: { value: 0, valid: true },
      A01829: { value: 0, valid: true },
      A01830: { value: 0, valid: true },
      A01831: { value: 0, valid: true },
      A01832: { value: a(0), valid: true },
      A01844: { value: a(0), valid: true },
      A01888: { value: t % 70 > 68 ? 1 : 0, valid: true },
      A01889: { value: sp(-200), valid: true },
      A01890: { value: sp(0), valid: true },
      A01891: { value: sp(0), valid: true },
      A01892: { value: sp(0), valid: true },
      A01893: { value: sp(0), valid: true },
      A02308: { value: 0, valid: true },
      A02309: { value: 0, valid: true },
      A02310: { value: 0, valid: true },
      A02311: { value: 0, valid: true },
      A02312: { value: a(0), valid: true },
      A02322: { value: a(0), valid: true },
      A02368: { value: 0, valid: true },
      A02369: { value: sp(-150), valid: true },
      A02370: { value: sp(0), valid: true },
      A02371: { value: sp(0), valid: true },
      A02372: { value: sp(0), valid: true },
      A02373: { value: sp(0), valid: true },
      A02417: { value: a(0), valid: true },
      A02420: { value: a(0), valid: true },
      A02436: { value: 0, valid: true },
      A02440: { value: t % 120 > 117 ? 1 : 0, valid: true },
      A02444: { value: 0, valid: true },
      A02563: { value: 0, valid: true },
      A02564: { value: 1, valid: true },
      A02566: { value: 0, valid: true },
      A02567: { value: 1, valid: true },
      A02569: { value: 0, valid: true },
      A02570: { value: 1, valid: true },
      A02572: { value: 0, valid: true },
      A02573: { value: 1, valid: true },
      A02575: { value: 0, valid: true },
      A02576: { value: 1, valid: true },
    },
    footer: foot,
  }
}

function handleRequest(req, res) {
  const origin = '*'
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers)
    res.end()
    return
  }

  if (req.url === '/health' || req.url === '/') {
    res.writeHead(200, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(
      `mock SD OK, seq=${seq}\nGET /api/sd-snapshots （含 COND、DOOR/OXY、WHEEL、F/CTL 等全页）\n各单页 /api/*-snapshot\n`,
    )
    return
  }

  if (req.url?.startsWith('/api/sd-snapshots')) {
    seq += 1
    const body = JSON.stringify({
      engine: buildMockEngineSnapshot(seq),
      bleed: buildMockBleedSnapshot(seq),
      fuel: buildMockFuelSnapshot(seq),
      elec: buildMockElecSnapshot(seq),
      hyd: buildMockHydSnapshot(seq),
      apu: buildMockApuSnapshot(seq),
      cabPress: buildMockCabPressSnapshot(seq),
      cond: buildMockCondSnapshot(seq),
      doorOxy: buildMockDoorOxySnapshot(seq),
      wheel: buildMockWheelSnapshot(seq),
      fctl: buildMockFctlSnapshot(seq),
    })
    res.writeHead(200, headers)
    res.end(body)
    return
  }

  if (req.url?.startsWith('/api/bleed-snapshot')) {
    seq += 1
    const body = JSON.stringify(buildMockBleedSnapshot(seq))
    res.writeHead(200, headers)
    res.end(body)
    return
  }

  if (req.url?.startsWith('/api/fuel-snapshot')) {
    seq += 1
    const body = JSON.stringify(buildMockFuelSnapshot(seq))
    res.writeHead(200, headers)
    res.end(body)
    return
  }

  if (req.url?.startsWith('/api/elec-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockElecSnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/hyd-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockHydSnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/apu-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockApuSnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/cab-press-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockCabPressSnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/cond-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockCondSnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/door-oxy-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockDoorOxySnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/wheel-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockWheelSnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/fctl-snapshot')) {
    seq += 1
    res.writeHead(200, headers)
    res.end(JSON.stringify(buildMockFctlSnapshot(seq)))
    return
  }

  if (req.url?.startsWith('/api/engine-snapshot')) {
    seq += 1
    const body = JSON.stringify(buildMockEngineSnapshot(seq))
    res.writeHead(200, headers)
    res.end(body)
    return
  }

  res.writeHead(404, headers)
  res.end(JSON.stringify({ error: 'Not found' }))
}

/**
 * 端口占用（例如上次 mock:sd 未退出）时自动顺延，避免 EADDRINUSE 直接崩溃。
 */
function listenWithFallback(port, attemptsLeft) {
  const server = http.createServer(handleRequest)

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && attemptsLeft > 1) {
      const next = port + 1
      console.warn(`[mock-sd] 端口 ${port} 已被占用，尝试 ${next}…`)
      server.close(() => listenWithFallback(next, attemptsLeft - 1))
      return
    }
    console.error('[mock-sd] 监听失败:', err.message)
    process.exit(1)
  })

  server.listen(port, '127.0.0.1', () => {
    console.log(`[mock-sd] http://127.0.0.1:${port}/api/sd-snapshots`)
    console.log(`[mock-sd] http://127.0.0.1:${port}/api/engine-snapshot`)
    if (port !== PREFERRED_PORT) {
      console.warn(
        `[mock-sd] 与默认 4010 不一致时，请把 .env.development 中 VITE_SD_MOCK_API 改为：http://127.0.0.1:${port}`,
      )
    }
  })
}

listenWithFallback(PREFERRED_PORT, PORT_FALLBACK_ATTEMPTS)
