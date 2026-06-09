/**
 * APU SD：A00307 转速 %，A00263 EGT °C，A00243 引气压力（bar，呈现时换算 PSI 供显示）。
 * XAPU_BLEED_OPEN：引气活门开（0/1，扩展键）。
 */

/** @typedef {import('../../engine/types.js').ParamSample} ParamSample */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

const BAR_TO_PSI = 14.5038

export function ruleApuN(param) {
  if (!param.valid || param.value == null) {
    return { mode: 'invalid', needleDeg: 35, text: 'XX', className: 'sd-val-amber' }
  }
  const v = Math.max(0, Math.min(120, Number(param.value)))
  return {
    mode: 'ok',
    value: v,
    needleDeg: 35 + (v / 120) * 110,
    text: String(Math.round(v)),
    className: 'sd-val-green',
  }
}

export function ruleApuEgt(param) {
  if (!param.valid || param.value == null) {
    return { mode: 'invalid', needleDeg: 35, text: 'XX', className: 'sd-val-amber' }
  }
  const v = Math.max(0, Math.min(1000, Number(param.value)))
  return {
    mode: 'ok',
    value: v,
    needleDeg: 35 + (v / 1000) * 110,
    text: String(Math.round(v)),
    className: 'sd-val-green',
  }
}

export function ruleApuBleedPsi(param) {
  if (!param.valid || param.value == null) {
    return { mode: 'invalid', psiText: 'XX', lineClass: 'sd-val-amber' }
  }
  const bar = Number(param.value)
  const psi = Math.round(bar * BAR_TO_PSI)
  return { mode: 'ok', psiText: String(psi), lineClass: 'sd-val-green' }
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} [input.params]
 */
export function applyApuRules(input) {
  const p = input.params || {}
  const ble = pget(p, 'XAPU_BLEED_OPEN')
  const bleedOpen = ble.valid && ble.value != null && Number(ble.value) !== 0

  return {
    n: ruleApuN(pget(p, 'A00307')),
    egt: ruleApuEgt(pget(p, 'A00263')),
    bleed: ruleApuBleedPsi(pget(p, 'A00243')),
    bleedValveOpen: bleedOpen,
    ecbFail: pget(p, 'A00256').valid && Number(pget(p, 'A00256').value) === 1,
    footer: input.footer,
  }
}
