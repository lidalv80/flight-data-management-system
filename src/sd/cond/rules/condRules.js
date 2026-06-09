/**
 * COND SD（空调）：区域现温 A00150/A00151/A00149；微调门位置 A02630/A02631/A02629；
 * 热空气按钮关断 A02194（Yes=0 关断）；活门示意用 XCOND_TRIM_*_PCT；
 * 货舱与目标温度为扩展键（见 condRegistry.json notes）。
 */

/** @typedef {import('../../engine/types.js').ParamSample} ParamSample */

function pget(params, id) {
  const s = params[id]
  if (!s) return { value: null, valid: false }
  return { value: s.value ?? null, valid: s.valid !== false }
}

export function ruleTempC(param) {
  if (!param.valid || param.value == null) return { text: '--', className: 'sd-val-amber' }
  return { text: String(Math.round(Number(param.value))), className: 'sd-val-green' }
}

/** DIS：state0=Yes → 工程值 0 为真（关断按钮按下） */
function discYes0(param) {
  return param.valid && param.value === 0
}

/** 热空气按钮未关断 → 可有热空气母管 */
export function ruleHotAirAvailable(pbOffParam) {
  return pbOffParam.valid && !discYes0(pbOffParam)
}

/**
 * TAV 0–100%：偏低偏冷、偏高偏热（示意 C/H 指向）
 * @returns {'C'|'H'|'mid'}
 */
export function ruleTavBias(param) {
  if (!param.valid || param.value == null) return 'mid'
  const v = Number(param.value)
  if (v < 42) return 'C'
  if (v > 58) return 'H'
  return 'mid'
}

/** 活门圆圈内画线：竖线=沿管连通示意，横线=关断示意（简图） */
export function ruleTrimValveClosed(pctParam) {
  if (!pctParam.valid || pctParam.value == null) return true
  const v = Number(pctParam.value)
  return v < 8 || v > 92
}

export function ruleTargetText(param) {
  if (!param.valid || param.value == null) return { text: '--', className: 'sd-val-amber' }
  return { text: String(Math.round(Number(param.value))), className: 'sd-val-green' }
}

/**
 * @param {object} input
 * @param {Record<string, ParamSample>} [input.params]
 */
export function applyCondRules(input) {
  const p = input.params || {}

  return {
    zones: {
      ckpt: {
        actual: ruleTempC(pget(p, 'A00150')),
        target: ruleTargetText(pget(p, 'XC_TARGET_CKPT')),
        tavBias: ruleTavBias(pget(p, 'A02630')),
        trimClosed: ruleTrimValveClosed(pget(p, 'XCOND_TRIM_CKPT_PCT')),
      },
      fwd: {
        actual: ruleTempC(pget(p, 'A00151')),
        target: ruleTargetText(pget(p, 'XC_TARGET_FWD')),
        tavBias: ruleTavBias(pget(p, 'A02631')),
        trimClosed: ruleTrimValveClosed(pget(p, 'XCOND_TRIM_FWD_PCT')),
      },
      aft: {
        actual: ruleTempC(pget(p, 'A00149')),
        target: ruleTargetText(pget(p, 'XC_TARGET_AFT')),
        tavBias: ruleTavBias(pget(p, 'A02629')),
        trimClosed: ruleTrimValveClosed(pget(p, 'XCOND_TRIM_AFT_PCT')),
      },
    },
    hotAir: {
      available: ruleHotAirAvailable(pget(p, 'A02194')),
      mainValveClosed: !ruleHotAirAvailable(pget(p, 'A02194')),
    },
    cargo: {
      fwd: {
        actual: ruleTempC(pget(p, 'XC_CARGO_FWD_TEMP')),
        target: ruleTargetText(pget(p, 'XC_CARGO_FWD_TGT')),
        valveOpen: pget(p, 'XC_CARGO_FWD_VALVE_OPEN').valid && Number(pget(p, 'XC_CARGO_FWD_VALVE_OPEN').value) !== 0,
        lowerValveOpen:
          pget(p, 'XC_CARGO_FWD_LOWER_VALVE_OPEN').valid && Number(pget(p, 'XC_CARGO_FWD_LOWER_VALVE_OPEN').value) !== 0,
      },
      aft: {
        actual: ruleTempC(pget(p, 'XC_CARGO_AFT_TEMP')),
        target: ruleTargetText(pget(p, 'XC_CARGO_AFT_TGT')),
        valveOpen: pget(p, 'XC_CARGO_AFT_VALVE_OPEN').valid && Number(pget(p, 'XC_CARGO_AFT_VALVE_OPEN').value) !== 0,
        lowerValveOpen:
          pget(p, 'XC_CARGO_AFT_LOWER_VALVE_OPEN').valid &&
          Number(pget(p, 'XC_CARGO_AFT_LOWER_VALVE_OPEN').value) !== 0,
      },
    },
    footer: input.footer,
  }
}
