/**
 * CAB PRESS SD（座舱增压页）。
 * 参量语义对齐 doc/arinc429Params「SD-座舱压力」分组；尚未从附件 xlsx 落注册表前，
 * 使用扩展键 XCAB_* 承载工程值，后续可与真实业务 ID 做别名映射。
 *
 * XCAB_ALT_FT：客舱高度 ft
 * XCAB_DP_PSI：客舱压差 psi
 * XCAB_VS_FPM：客舱垂直速度 ft/min
 * XCAB_LDG_AUTO：着陆标高 AUTO（1=自动）
 * XCAB_LDG_FT：着陆标高 ft（AUTO 时为 FM 计算值示意）
 * XCAB_OFV_PCT：外流活门开度 0–100
 */

/** @typedef {import('../../engine/types.js').ParamSample} ParamSample */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

export function ruleCabAlt(param) {
  if (!param.valid || param.value == null) {
    return { mode: 'invalid', needleDeg: 35, text: 'XX', className: 'sd-val-amber' }
  }
  const v = Math.max(0, Math.min(10000, Number(param.value)))
  return {
    mode: 'ok',
    value: v,
    needleDeg: 35 + (v / 10000) * 110,
    text: String(Math.round(v)),
    className: 'sd-val-green',
  }
}

export function ruleDeltaP(param) {
  if (!param.valid || param.value == null) {
    return { mode: 'invalid', needleDeg: 35, text: 'XX', className: 'sd-val-amber' }
  }
  const v = Math.max(0, Math.min(10.5, Number(param.value)))
  return {
    mode: 'ok',
    value: v,
    needleDeg: 35 + (v / 10.5) * 110,
    text: v.toFixed(1),
    className: 'sd-val-green',
  }
}

export function ruleVs(param) {
  if (!param.valid || param.value == null) {
    return { mode: 'invalid', needleDeg: 90, text: 'XX', className: 'sd-val-amber' }
  }
  const v = Math.max(-2000, Math.min(2000, Number(param.value)))
  return {
    mode: 'ok',
    value: v,
    needleDeg: 90 + (v / 2000) * 55,
    text: String(Math.round(v)),
    className: 'sd-val-green',
  }
}

/**
 * @param {ParamSample} autoParam XCAB_LDG_AUTO
 * @param {ParamSample} ftParam XCAB_LDG_FT
 */
export function ruleLdgElev(autoParam, ftParam) {
  const isAuto = autoParam.valid && autoParam.value != null && Number(autoParam.value) !== 0

  if (isAuto) {
    const sub =
      ftParam.valid && ftParam.value != null
        ? { text: String(Math.round(Number(ftParam.value))), className: 'sd-val-green' }
        : { text: '---', className: 'sd-invalid' }
    return { mode: 'auto', sub }
  }

  if (!ftParam.valid || ftParam.value == null) {
    return { mode: 'manual', text: 'XX', className: 'sd-val-amber' }
  }
  return {
    mode: 'manual',
    text: String(Math.round(Number(ftParam.value))),
    className: 'sd-val-green',
  }
}

export function ruleOfv(param) {
  if (!param.valid || param.value == null) {
    return { mode: 'invalid', needleDeg: 35, text: 'XX', className: 'sd-val-amber' }
  }
  const v = Math.max(0, Math.min(100, Number(param.value)))
  return {
    mode: 'ok',
    value: v,
    needleDeg: 35 + (v / 100) * 110,
    text: String(Math.round(v)),
    className: 'sd-val-green',
  }
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} [input.params]
 */
export function applyCabPressRules(input) {
  const p = input.params || {}
  return {
    cabAlt: ruleCabAlt(pget(p, 'XCAB_ALT_FT')),
    deltaP: ruleDeltaP(pget(p, 'XCAB_DP_PSI')),
    vs: ruleVs(pget(p, 'XCAB_VS_FPM')),
    ldgElev: ruleLdgElev(pget(p, 'XCAB_LDG_AUTO'), pget(p, 'XCAB_LDG_FT')),
    ofv: ruleOfv(pget(p, 'XCAB_OFV_PCT')),
    footer: input.footer,
  }
}
