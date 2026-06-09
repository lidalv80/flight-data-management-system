/**
 * HYD SD：压力 A01658/A00429/A02808（PSI）；发动机泵按钮断开 A01656/A02806 为 Yes=0；
 * 黄电动泵接通 A02802 Yes=0；PTU A02256 活门接通 Yes=0，A02258 按钮断开 Yes=0；
 * 油箱油量 A01659 等 0～63.9375 L；RAT 未收好 A02287 Yes=0。
 */

/** @typedef {import('../../engine/types.js').ParamSample} ParamSample */

const RSVR_MAX_L = 63.9375

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

/** state0=Yes → 工程值 0 为真（与燃油页 DIS 约定一致） */
export function discYes0(param) {
  return param.valid && param.value === 0
}

export function rulePsiText(param) {
  if (!param.valid || param.value == null) return { text: '--', className: 'sd-val-amber' }
  return { text: String(Math.round(Number(param.value))), className: 'sd-val-green' }
}

/** 发动机泵运行：按钮非断开 → value===1 */
export function ruleEngPumpOn(pbOffParam) {
  return pbOffParam.valid && pbOffParam.value === 1
}

/** 黄电动泵运行：接通 Yes=0 */
export function ruleYellowElecOn(pumpOnParam) {
  return discYes0(pumpOnParam)
}

export function ruleReservoirFill(param) {
  if (!param.valid || param.value == null) return { ratio: 0, className: 'sd-val-amber' }
  const r = Math.max(0, Math.min(1, Number(param.value) / RSVR_MAX_L))
  return { ratio: r, className: 'sd-val-green' }
}

export function rulePtuActive(valveOnParam, pbOffParam) {
  const valve = discYes0(valveOnParam)
  const pbOff = discYes0(pbOffParam)
  return valve && !pbOff
}

export function ruleRatDeployed(notStowedParam) {
  return discYes0(notStowedParam)
}

export function ruleBlueElecOn(params) {
  const p = pget(params, 'XH_BLUE_ELEC_ON')
  if (p.valid && p.value != null) return Number(p.value) !== 0
  return false
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} [input.params]
 */
export function applyHydRules(input) {
  const p = input.params || {}

  return {
    psi: {
      green: rulePsiText(pget(p, 'A01658')),
      blue: rulePsiText(pget(p, 'A00429')),
      yellow: rulePsiText(pget(p, 'A02808')),
    },
    pumps: {
      greenEngOn: ruleEngPumpOn(pget(p, 'A01656')),
      yellowEngOn: ruleEngPumpOn(pget(p, 'A02806')),
      yellowElecOn: ruleYellowElecOn(pget(p, 'A02802')),
      blueElecOn: ruleBlueElecOn(p),
    },
    reservoir: {
      green: ruleReservoirFill(pget(p, 'A01659')),
      blue: ruleReservoirFill(pget(p, 'A00430')),
      yellow: ruleReservoirFill(pget(p, 'A02809')),
    },
    ptu: rulePtuActive(pget(p, 'A02256'), pget(p, 'A02258')),
    ratDeployed: ruleRatDeployed(pget(p, 'A02287')),
    footer: input.footer,
  }
}
