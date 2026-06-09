/**
 * FUEL SD 显示规则。
 * - F.USED / 流量计时：复用 ENGINE 页 `ruleFuelUsedSide`（A01557/58、S00004/05）。
 * - 总油量 A02687：附件为 LBS，呈现为 kg。
 * - 分舱显示：附件部分 BNR 行无 S 列业务号，使用扩展键 XFQ_*（kg，已由译码/mock 换算）。
 *
 * DIS 参数 state0/state1 与工程值约定（与附件 参数汇总 一致）：
 * - 「连接器接通」类：state0=Yes, state0 对应 value===0 为接通。
 * - 「低压力」类：state0=Yes 表示低压力；value===0 为 Yes（异常）。
 * - FQI 失效：state1=Fault；value===1 为故障。
 */
import { ruleFuelUsedSide } from '../../engine/rules/engineRules.js'

const LB_TO_KG = 0.45359237

/** @typedef {import('../../engine/types.js').ParamSample} ParamSample */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

/** DIS：state0 为「肯定/接通/Yes」时，工程值 0 表示该项为真 */
function discYes(param) {
  const { value, valid } = param
  if (!valid || value == null) return false
  return Number(value) === 0
}

function discFault(param) {
  const { value, valid } = param
  if (!valid || value == null) return false
  return Number(value) === 1
}

export function ruleFqiFailed(pFqi1, pFqi2) {
  return discFault(pFqi1) || discFault(pFqi2)
}

/** 泵运行示意：连接器接通且非低压力 */
export function rulePumpRun(cntorParam, lowPressParam) {
  const on = discYes(cntorParam)
  const low = discYes(lowPressParam)
  if (!cntorParam.valid) return false
  if (lowPressParam.valid && low) return false
  return on
}

export function ruleCrossfeedOpen(pFo) {
  return discYes(pFo)
}

export function ruleCrossfeedClosed(pFc) {
  return discYes(pFc)
}

export function ruleCtrTransferWarn(pNfc, pNfo) {
  return discYes(pNfc) || discYes(pNfo)
}

/**
 * BNR 油箱 kg（扩展键）；FQI 故障时琥珀短划线
 * @param {ParamSample} paramKg
 * @param {boolean} fqiFailed
 */
export function ruleTankDisplayKg(paramKg, fqiFailed) {
  if (fqiFailed) return { mode: 'dash', className: 'sd-val-amber' }
  const { value, valid } = paramKg
  if (!valid || value == null) return { mode: 'dash', className: 'sd-val-amber' }
  const n = Math.round(Number(value))
  return { mode: 'number', text: String(n), className: 'sd-val-green' }
}

export function ruleTempC(param) {
  const { value, valid } = param
  if (!valid || value == null) return { text: '--', className: 'sd-val-amber' }
  return { text: String(Math.round(Number(value))), className: 'sd-val-green' }
}

/** S00004+S00005 单位 PPH（lb/h）→ 总 kg/min */
export function ruleFuelFlowKkgMin(p1, p2) {
  const v1 = p1.valid && p1.value != null ? Number(p1.value) : null
  const v2 = p2.valid && p2.value != null ? Number(p2.value) : null
  if (v1 == null || v2 == null) return { mode: 'dash', className: 'sd-val-amber' }
  const pph = v1 + v2
  const kgMin = (pph * LB_TO_KG) / 60
  return { mode: 'number', text: String(Math.round(kgMin)), className: 'sd-val-green' }
}

/** A02687 总燃油 LBS → kg 显示 */
export function ruleFobKg(paramLbs, fqiFailed) {
  if (fqiFailed) return { mode: 'dash', className: 'sd-val-amber' }
  const { value, valid } = paramLbs
  if (!valid || value == null) return { mode: 'dash', className: 'sd-val-amber' }
  const kg = Math.round(Number(value) * LB_TO_KG)
  return { mode: 'number', text: String(kg), className: 'sd-val-green' }
}

/** @param {{ mode: string, text?: string }} left @param {{ mode: string, text?: string }} right */
export function ruleFuelUsedTotal(leftRule, rightRule) {
  if (leftRule.mode === 'number' && rightRule.mode === 'number' && leftRule.text != null && rightRule.text != null) {
    const sum = Number(leftRule.text) + Number(rightRule.text)
    return { mode: 'number', text: String(sum), className: 'sd-val-green' }
  }
  return { mode: 'dash', className: 'sd-val-amber' }
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} [input.params]
 * @param {import('../../engine/types.js').EngineTemporalFlags} [input.timers]
 */
export function applyFuelRules(input) {
  const params = input.params || {}
  const t = input.timers || {}

  const leftUsed = ruleFuelUsedSide(
    pget(params, 'A01557'),
    pget(params, 'S00004'),
    t.fuelFlow1InvalidOver1Min,
  )
  const rightUsed = ruleFuelUsedSide(
    pget(params, 'A01558'),
    pget(params, 'S00005'),
    t.fuelFlow2InvalidOver1Min,
  )

  const fqiFailed = ruleFqiFailed(pget(params, 'A01532'), pget(params, 'A01533'))

  return {
    fUsed: {
      left: leftUsed,
      right: rightUsed,
      total: ruleFuelUsedTotal(leftUsed, rightUsed),
    },
    tanks: {
      wingL: ruleTankDisplayKg(pget(params, 'XFQ_WING_L'), fqiFailed),
      center: ruleTankDisplayKg(pget(params, 'XFQ_CENTER'), fqiFailed),
      wingR: ruleTankDisplayKg(pget(params, 'XFQ_WING_R'), fqiFailed),
      innerL: ruleTankDisplayKg(pget(params, 'XFQ_INNER_L'), fqiFailed),
      innerR: ruleTankDisplayKg(pget(params, 'XFQ_INNER_R'), fqiFailed),
    },
    temps: {
      outerL: ruleTempC(pget(params, 'A01554')),
      outerR: ruleTempC(pget(params, 'A01556')),
    },
    pumps: {
      l1: rulePumpRun(pget(params, 'A01907'), pget(params, 'A01908')),
      l2: rulePumpRun(pget(params, 'A01909'), pget(params, 'A01910')),
      r1: rulePumpRun(pget(params, 'A02387'), pget(params, 'A02388')),
      r2: rulePumpRun(pget(params, 'A02389'), pget(params, 'A02390')),
      /** 中央油箱泵：附件无单独 S 列项时由 XFQ_PUMP_CTR（0/1）示意 */
      center: (() => {
        const p = pget(params, 'XFQ_PUMP_CTR')
        if (!p.valid || p.value == null) return false
        return Number(p.value) !== 0
      })(),
    },
    crossfeed: {
      open: ruleCrossfeedOpen(pget(params, 'A01560')),
      closed: ruleCrossfeedClosed(pget(params, 'A01559')),
    },
    ctrTransfer: {
      warn: ruleCtrTransferWarn(pget(params, 'A00518'), pget(params, 'A00519')),
    },
    fuelFlow: ruleFuelFlowKkgMin(pget(params, 'S00004'), pget(params, 'S00005')),
    fob: ruleFobKg(pget(params, 'A02687'), fqiFailed),
    footer: input.footer,
  }
}
