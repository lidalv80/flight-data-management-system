/**
 * BLEED SD 显示规则（依据研究报告「BLEED 页面」摘编）。
 * 预冷器进口压力 A00958/A01234：4–57 PSI 绿，否则琥珀。
 * 预冷器出口温度 A00959/A01235：绿色区间见报告；琥珀由 timers 或超限简化判断。
 */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

export function rulePrecoolInletPsi(param) {
  const { value, valid } = param
  if (!valid || value == null) return { text: '--', color: 'amber' }
  const ok = value >= 4 && value <= 57
  return { text: String(Math.round(value)), color: ok ? 'green' : 'amber' }
}

export function rulePrecoolOutletTemp(param, timerAmber) {
  const { value, valid } = param
  if (!valid || value == null) return { text: '--', color: 'amber' }
  const outOfGreen = value <= 150 || value >= 257
  const amber = Boolean(timerAmber) || outOfGreen
  return { text: String(Math.round(value)), color: amber ? 'amber' : 'green' }
}

/** HPV not fully closed：1 = 未全关（引气路径可通），示意竖线阀“开” */
export function ruleHpvOpen(param) {
  const { value, valid } = param
  if (!valid || value == null) return false
  return Number(value) === 1
}

/** PRV not fully closed：1 = 未全关（活门开） */
export function rulePrvOpen(param) {
  const { value, valid } = param
  if (!valid || value == null) return false
  return Number(value) === 1
}

/** Cross bleed position：1 = open（示意） */
export function ruleCrossbleedOpen(param) {
  const { value, valid } = param
  if (!valid || value == null) return false
  return Number(value) === 1
}

/**
 * 顶部热交换示意：低温侧 / 高温侧数值（参考图；高温侧用预冷出口，低温侧为简化派生）
 */
export function ruleHeatexTop(paramOutlet) {
  const hot = paramOutlet.value != null ? Math.round(paramOutlet.value) : 150
  const cold =
    paramOutlet.value != null ? Math.max(10, Math.min(40, hot - 115)) : 19
  return { coldText: String(cold), hotText: String(hot) }
}

/**
 * @param {object} input
 * @param {Record<string, import('../../engine/types.js').ParamSample>} [input.params]
 * @param {object} [input.timers]
 * @param {boolean} [input.timers.precoolOutAmberEng1]
 * @param {boolean} [input.timers.precoolOutAmberEng2]
 */
export function applyBleedRules(input) {
  const p = input.params || {}
  const t = input.timers || {}

  const pInL = pget(p, 'A00958')
  const pInR = pget(p, 'A01234')
  const pOutL = pget(p, 'A00959')
  const pOutR = pget(p, 'A01235')

  return {
    side1: {
      heatex: ruleHeatexTop(pOutL),
      midPsi: rulePrecoolInletPsi(pInL),
      midTemp: rulePrecoolOutletTemp(pOutL, t.precoolOutAmberEng1),
      hpvOpen: ruleHpvOpen(pget(p, 'A00895')),
      prvOpen: rulePrvOpen(pget(p, 'A00962')),
    },
    side2: {
      heatex: ruleHeatexTop(pOutR),
      midPsi: rulePrecoolInletPsi(pInR),
      midTemp: rulePrecoolOutletTemp(pOutR, t.precoolOutAmberEng2),
      hpvOpen: ruleHpvOpen(pget(p, 'A01171')),
      prvOpen: rulePrvOpen(pget(p, 'A01238')),
    },
    center: {
      crossbleedOpen: ruleCrossbleedOpen(pget(p, 'A00593')),
      ramAirOn: discreteTrue(pget(p, 'A02286')),
      onGround: discreteTrue(pget(p, 'A00105')),
    },
    footer: input.footer,
  }
}

function discreteTrue(param) {
  const { value, valid } = param
  if (!valid || value == null) return false
  return Number(value) === 1
}
