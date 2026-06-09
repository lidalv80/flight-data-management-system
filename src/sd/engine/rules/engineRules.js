/**
 * ENGINE SD 显示规则（可追溯至研究报告 §ENGINE 页面）。
 * 纯函数：输入工程值与计时标志，输出中间判决结果。
 */

/** @typedef {import('../types.js').ParamSample} ParamSample */

const LB_TO_KG = 0.45359237

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

/**
 * F.USED：有 A01557/58 数据且燃油流未长期失效 → 绿字 10kg 步进；否则琥珀短划线。
 * 研究报告：S00004/05 无数据超 1 min → 琥珀短划线（由 timers 表达）。
 */
export function ruleFuelUsedSide(fuelUsedParam, fuelFlowParam, flowInvalidOver1Min) {
  const fu = fuelUsedParam
  const ff = fuelFlowParam
  if (flowInvalidOver1Min || !fu.valid || fu.value == null) {
    return { mode: 'dash', color: 'amber' }
  }
  if (ff.valid === false) {
    return { mode: 'dash', color: 'amber' }
  }
  const kg = fu.value * LB_TO_KG
  const stepped = Math.round(kg / 10) * 10
  return { mode: 'number', color: 'green', text: String(stepped) }
}

/**
 * 滑油 QT：1.35~24.25 绿；0~1.35 闪烁（研究报告：(0,1.35)）。
 */
export function ruleOilQt(param) {
  const { value, valid } = param
  if (!valid || value == null) {
    return { value: null, blink: false, needle: 0, text: '--', color: 'green' }
  }
  const v = value
  const blink = v > 0 && v < 1.35
  const inNormal = v >= 1.35 && v < 24.25
  const color = inNormal || blink ? 'green' : 'green'
  const clamped = Math.max(0, Math.min(24.25, v))
  return {
    value: v,
    blink,
    needle: clamped,
    text: v.toFixed(1),
    color,
  }
}

/**
 * 滑油压力：&lt;13 红区；13~90 绿；其余由 temporal.oilPsiBlinkEng* 控制闪烁（手册细条件见文档注释）。
 */
export function ruleOilPsi(param, temporalBlink) {
  const { value, valid } = param
  if (!valid || value == null) {
    return { value: null, blink: false, needle: 0, text: '--', color: 'green', needleColor: 'green' }
  }
  const v = value
  const red = v < 13
  const blink = Boolean(temporalBlink)
  const needle = Math.max(0, Math.min(130, v))
  const color = red ? 'red' : 'green'
  const needleColor = red ? 'red' : 'green'
  return { value: v, blink, needle, text: String(Math.round(v)), color, needleColor }
}

/** 滑油温度：&lt;140 绿；&gt;140 闪；回落至 &lt;135 停闪（停闪由 timers 提供 oilTempRecoverEng*）。 */
export function ruleOilTemp(param, temporaryBlink) {
  const { value, valid } = param
  if (!valid || value == null) {
    return { value: null, blink: false, text: '--' }
  }
  const v = value
  const hot = v > 140
  const blink = Boolean(temporaryBlink ?? hot)
  return { value: v, blink, text: String(Math.round(v)) }
}

/** N1 振动：&gt;6 闪 */
export function ruleVibN1(param) {
  const { value, valid } = param
  if (!valid || value == null) return { value: null, blink: false, text: '--' }
  const v = value
  return { value: v, blink: v > 6, text: v.toFixed(1) }
}

/** N2 振动：&gt;4.3 闪 */
export function ruleVibN2(param) {
  const { value, valid } = param
  if (!valid || value == null) return { value: null, blink: false, text: '--' }
  const v = value
  return { value: v, blink: v > 4.3, text: v.toFixed(1) }
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} input.params
 * @param {import('../types.js').EngineTemporalFlags} [input.timers]
 */
export function applyEngineRules(input) {
  const params = input.params || {}
  const t = input.timers || {}

  return {
    fuelUsed: {
      left: ruleFuelUsedSide(pget(params, 'A01557'), pget(params, 'S00004'), t.fuelFlow1InvalidOver1Min),
      right: ruleFuelUsedSide(pget(params, 'A01558'), pget(params, 'S00005'), t.fuelFlow2InvalidOver1Min),
    },
    oilQt: {
      left: ruleOilQt(pget(params, 'A02108')),
      right: ruleOilQt(pget(params, 'A02110')),
    },
    oilPsi: {
      left: ruleOilPsi(pget(params, 'A02104'), t.oilPsiBlinkEng1),
      right: ruleOilPsi(pget(params, 'A02106'), t.oilPsiBlinkEng2),
    },
    oilTemp: {
      left: ruleOilTemp(pget(params, 'A02112'), t.oilTempBlinkEng1),
      right: ruleOilTemp(pget(params, 'A02114'), t.oilTempBlinkEng2),
    },
    vibN1: {
      left: ruleVibN1(pget(params, 'A02006')),
      right: ruleVibN1(pget(params, 'A02007')),
    },
    vibN2: {
      left: ruleVibN2(pget(params, 'A02016')),
      right: ruleVibN2(pget(params, 'A02017')),
    },
  }
}
