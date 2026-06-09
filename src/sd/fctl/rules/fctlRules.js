/**
 * F/CTL SD：附件 SD-飞控，见 fctlRegistry.json notes。
 */

/** 附件 BNR 舵面/扰流板多数 resolution≈0.08789°/LSB */
const DEG_PER_LSB = 0.087890625

/** 每对左右扰流板共用同一 POS VALID / FAULT 离散量 */
const SPOILER_ROWS = [
  { bnrL: 'A01889', bnrR: 'A02369', valid: 'A02564', fault: 'A02563' },
  { bnrL: 'A01890', bnrR: 'A02370', valid: 'A02567', fault: 'A02566' },
  { bnrL: 'A01891', bnrR: 'A02371', valid: 'A02570', fault: 'A02569' },
  { bnrL: 'A01892', bnrR: 'A02372', valid: 'A02573', fault: 'A02572' },
  { bnrL: 'A01893', bnrR: 'A02373', valid: 'A02576', fault: 'A02575' },
]

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

export function ruleDiscFaultNotFault(p) {
  if (!p.valid || p.value == null) return false
  return Number(p.value) === 1
}

export function ruleDiscYesMeansFault(p) {
  if (!p.valid || p.value == null) return false
  return Number(p.value) === 1
}

/** state0=Yes 表示可用：工程值 0 为 Yes */
export function ruleAvailYesAt0(p) {
  if (!p.valid || p.value == null) return false
  return Number(p.value) === 0
}

export function ruleSpoilerPosValid(p) {
  if (!p.valid || p.value == null) return false
  return Number(p.value) === 1
}

export function ruleBnDegrees(p, mul = DEG_PER_LSB) {
  if (!p.valid || p.value == null) return { text: 'XX', className: 'sd-val-amber' }
  const d = Number(p.value) * mul
  return { text: d.toFixed(1), className: 'sd-val-green' }
}

export function ruleSpoilerSurface(bnrP, validP, faultP) {
  if (ruleDiscYesMeansFault(faultP)) return { text: 'XX', className: 'sd-val-amber' }
  if (!ruleSpoilerPosValid(validP)) return { text: 'XX', className: 'sd-val-amber' }
  return ruleBnDegrees(bnrP)
}

export function spoilerDeflectRatio(bnrP, validP, faultP) {
  if (ruleDiscYesMeansFault(faultP) || !ruleSpoilerPosValid(validP)) return 0
  if (!bnrP.valid || bnrP.value == null) return 0
  const deg = Math.abs(Number(bnrP.value) * DEG_PER_LSB)
  return Math.min(1, deg / 50)
}

/**
 * @param {object} input
 * @param {Record<string, { value?: number | null; valid?: boolean }>} [input.params]
 */
export function applyFctlRules(input) {
  const par = input.params || {}

  const spoilers = { l: [], r: [], visualL: [], visualR: [] }
  for (const row of SPOILER_ROWS) {
    const v = pget(par, row.valid)
    const f = pget(par, row.fault)
    const bL = pget(par, row.bnrL)
    const bR = pget(par, row.bnrR)
    spoilers.l.push(ruleSpoilerSurface(bL, v, f))
    spoilers.r.push(ruleSpoilerSurface(bR, v, f))
    spoilers.visualL.push(spoilerDeflectRatio(bL, v, f))
    spoilers.visualR.push(spoilerDeflectRatio(bR, v, f))
  }

  return {
    computers: {
      elac1: { fault: ruleDiscFaultNotFault(pget(par, 'A00756')) },
      elac2: { fault: ruleDiscFaultNotFault(pget(par, 'A00760')) },
      sec1: { fault: ruleDiscFaultNotFault(pget(par, 'A02436')) },
      sec2: { fault: ruleDiscFaultNotFault(pget(par, 'A02440')) },
      sec3: { fault: ruleDiscYesMeansFault(pget(par, 'A02444')) },
    },
    aileron: {
      lhDeg: ruleBnDegrees(pget(par, 'A01832')),
      rhDeg: ruleBnDegrees(pget(par, 'A02312')),
      lhBlueFault: ruleDiscYesMeansFault(pget(par, 'A01829')),
      lhGreenFault: ruleDiscYesMeansFault(pget(par, 'A01831')),
      rhGreenFault: ruleDiscYesMeansFault(pget(par, 'A02311')),
      rhBlueFault: ruleDiscYesMeansFault(pget(par, 'A02309')),
      lhBlueAvail: ruleAvailYesAt0(pget(par, 'A01828')),
      lhGreenAvail: ruleAvailYesAt0(pget(par, 'A01830')),
      rhGreenAvail: ruleAvailYesAt0(pget(par, 'A02308')),
      rhBlueAvail: ruleAvailYesAt0(pget(par, 'A02310')),
    },
    elevator: {
      lhDeg: ruleBnDegrees(pget(par, 'A01844')),
      rhDeg: ruleBnDegrees(pget(par, 'A02322')),
    },
    rudder: {
      posDeg: ruleBnDegrees(pget(par, 'A02417')),
      trimDeg: ruleBnDegrees(pget(par, 'A02420')),
    },
    spoilers,
    spoilerOut: {
      left1: ruleDiscYesMeansFault(pget(par, 'A01888')),
      right1: ruleDiscYesMeansFault(pget(par, 'A02368')),
    },
    footer: input.footer,
  }
}
