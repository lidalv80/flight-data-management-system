import { applyEngineRules } from '../rules/engineRules.js'
import { ENGINE_LAYOUT as L } from '../engineLayout.js'

/** 指针角度（数学角：0° 东向，逆时针为正） */
export function qtNeedleAngleDeg(engineeringQt) {
  const v = Math.max(0, Math.min(24.25, engineeringQt))
  return 35 + (v / 24.25) * 110
}

export function psiNeedleAngleDeg(engineeringPsi) {
  const v = Math.max(0, Math.min(130, engineeringPsi))
  return 210 - (v / 130) * 90
}

export function needleLineEnd(cx, cyPivot, len, angleDegMath) {
  const rad = (angleDegMath * Math.PI) / 180
  return {
    x2: cx + len * Math.cos(rad),
    y2: cyPivot - len * Math.sin(rad),
  }
}

/**
 * @param {ReturnType<typeof applyEngineRules>} rules
 * @param {object} [footer]
 * @param {string} [footer.tatText]
 * @param {string} [footer.satText]
 * @param {string} [footer.utcText]
 * @param {{ mode: 'invalid' } | { mode: 'value', text: string }} [footer.gw]
 */
function rulesToViewModel(rules, footer) {
  const rQt = L.rQt
  const rPsi = L.rPsi
  const cyQt = L.cyQt
  const cyPsi = L.cyPsi
  const yPivotQt = L.yPivotQt
  const yPivotPsi = L.yPivotPsi
  const xL = L.xL
  const xR = L.xR
  const len = L.lenNeedle

  const qtL = rules.oilQt.left
  const qtR = rules.oilQt.right
  const psiL = rules.oilPsi.left
  const psiR = rules.oilPsi.right

  const angQtL = qtNeedleAngleDeg(qtL.needle ?? 0)
  const angQtR = qtNeedleAngleDeg(qtR.needle ?? 0)
  const angPsiL = psiNeedleAngleDeg(psiL.needle ?? 0)
  const angPsiR = psiNeedleAngleDeg(psiR.needle ?? 0)

  const vm = {
    fuelUsedLeft:
      rules.fuelUsed.left.mode === 'number'
        ? { mode: 'number', text: rules.fuelUsed.left.text, className: 'sd-val-green' }
        : { mode: 'dash', className: 'sd-val-amber' },
    fuelUsedRight:
      rules.fuelUsed.right.mode === 'number'
        ? { mode: 'number', text: rules.fuelUsed.right.text, className: 'sd-val-green' }
        : { mode: 'dash', className: 'sd-val-amber' },

    oilQt: {
      left: {
        text: qtL.text,
        textClass: qtL.color === 'red' ? 'sd-val-red' : 'sd-val-green',
        blink: qtL.blink,
        needle: needleLineEnd(xL, yPivotQt, len, angQtL),
        needleClass: qtL.color === 'red' ? 'sd-needle sd-needle-red' : 'sd-needle',
      },
      right: {
        text: qtR.text,
        textClass: qtR.color === 'red' ? 'sd-val-red' : 'sd-val-green',
        blink: qtR.blink,
        needle: needleLineEnd(xR, yPivotQt, len, angQtR),
        needleClass: qtR.color === 'red' ? 'sd-needle sd-needle-red' : 'sd-needle',
      },
    },
    oilPsi: {
      left: {
        text: psiL.text,
        textClass: psiL.color === 'red' ? 'sd-val-red' : 'sd-val-green',
        blink: psiL.blink,
        needle: needleLineEnd(xL, yPivotPsi, len, angPsiL),
        needleClass: psiL.needleColor === 'red' ? 'sd-needle sd-needle-red' : 'sd-needle',
      },
      right: {
        text: psiR.text,
        textClass: psiR.color === 'red' ? 'sd-val-red' : 'sd-val-green',
        blink: psiR.blink,
        needle: needleLineEnd(xR, yPivotPsi, len, angPsiR),
        needleClass: psiR.needleColor === 'red' ? 'sd-needle sd-needle-red' : 'sd-needle',
      },
    },
    oilTemp: {
      left: {
        text: rules.oilTemp.left.text,
        className: 'sd-val-green',
        blink: rules.oilTemp.left.blink,
      },
      right: {
        text: rules.oilTemp.right.text,
        className: 'sd-val-green',
        blink: rules.oilTemp.right.blink,
      },
    },
    vibN1: {
      left: {
        text: rules.vibN1.left.text,
        className: 'sd-val-green',
        blink: rules.vibN1.left.blink,
      },
      right: {
        text: rules.vibN1.right.text,
        className: 'sd-val-green',
        blink: rules.vibN1.right.blink,
      },
    },
    vibN2: {
      left: {
        text: rules.vibN2.left.text,
        className: 'sd-val-green',
        blink: rules.vibN2.left.blink,
      },
      right: {
        text: rules.vibN2.right.text,
        className: 'sd-val-green',
        blink: rules.vibN2.right.blink,
      },
    },
    footer: footer || {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'invalid' },
    },
  }

  return vm
}

/**
 * @param {object} input
 * @param {Record<string, import('../types.js').ParamSample>} input.params
 * @param {import('../types.js').EngineTemporalFlags} [input.timers]
 * @param {object} [input.footer]
 */
export function buildEngineViewModel(input) {
  const rules = applyEngineRules(input)
  return rulesToViewModel(rules, input.footer)
}

/** 与 engine.png 接近的演示快照（磅/工程单位与研究报告一致） */
export function createDemoEngineInput() {
  return {
    params: {
      A01557: { value: 110, valid: true },
      A01558: { value: 110, valid: true },
      S00004: { value: 100, valid: true },
      S00005: { value: 100, valid: true },
      A02108: { value: 13.5, valid: true },
      A02110: { value: 12.5, valid: true },
      A02104: { value: 23, valid: true },
      A02106: { value: 23, valid: true },
      A02112: { value: 56, valid: true },
      A02114: { value: 56, valid: true },
      A02006: { value: 0.5, valid: true },
      A02007: { value: 0.6, valid: true },
      A02016: { value: 0.9, valid: true },
      A02017: { value: 1.0, valid: true },
    },
    timers: {},
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'invalid' },
    },
  }
}

export function createDemoEngineViewModel() {
  return buildEngineViewModel(createDemoEngineInput())
}
