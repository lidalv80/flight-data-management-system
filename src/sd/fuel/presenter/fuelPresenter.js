import { applyFuelRules } from '../rules/fuelRules.js'

function sideFuelUsedVm(side) {
  if (side.mode === 'number' && side.text != null) {
    return { mode: 'number', text: side.text, className: 'sd-val-green' }
  }
  return { mode: 'dash', className: 'sd-val-amber' }
}

function mergeFooter(footer) {
  return (
    footer || {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'invalid' },
    }
  )
}

/**
 * @param {Parameters<typeof applyFuelRules>[0]} input
 */
export function buildFuelViewModel(input) {
  const rules = applyFuelRules(input)
  const f = mergeFooter(rules.footer)
  return {
    fUsed: {
      eng1: sideFuelUsedVm(rules.fUsed.left),
      eng2: sideFuelUsedVm(rules.fUsed.right),
      total: rules.fUsed.total,
    },
    tanks: rules.tanks,
    temps: rules.temps,
    pumps: rules.pumps,
    crossfeed: rules.crossfeed,
    ctrTransfer: rules.ctrTransfer,
    fuelFlow: rules.fuelFlow,
    fob: rules.fob,
    footer: f,
  }
}

const LB_TO_KG = 0.45359237

export function createDemoFuelInput() {
  const wingKg = 4600
  const ctrKg = 0
  const fobLbs = Math.round((wingKg * 2 + ctrKg) / LB_TO_KG)
  const fuelUsedLbsL = 100
  const fuelUsedLbsR = 132
  const ffPphEach = 661

  return {
    params: {
      A01557: { value: fuelUsedLbsL, valid: true },
      A01558: { value: fuelUsedLbsR, valid: true },
      S00004: { value: ffPphEach, valid: true },
      S00005: { value: ffPphEach, valid: true },
      A02687: { value: fobLbs, valid: true },
      A01554: { value: 8, valid: true },
      A01556: { value: 8, valid: true },
      A01532: { value: 0, valid: true },
      A01533: { value: 0, valid: true },
      XFQ_WING_L: { value: wingKg, valid: true },
      XFQ_CENTER: { value: ctrKg, valid: true },
      XFQ_WING_R: { value: wingKg, valid: true },
      XFQ_INNER_L: { value: 0, valid: true },
      XFQ_INNER_R: { value: 0, valid: true },
      XFQ_PUMP_CTR: { value: ctrKg > 0 ? 1 : 0, valid: true },
      A01907: { value: 0, valid: true },
      A01908: { value: 1, valid: true },
      A01909: { value: 0, valid: true },
      A01910: { value: 1, valid: true },
      A02387: { value: 0, valid: true },
      A02388: { value: 1, valid: true },
      A02389: { value: 0, valid: true },
      A02390: { value: 1, valid: true },
      A01560: { value: 1, valid: true },
      A01559: { value: 1, valid: true },
      A00518: { value: 1, valid: true },
      A00519: { value: 1, valid: true },
    },
    timers: {
      fuelFlow1InvalidOver1Min: false,
      fuelFlow2InvalidOver1Min: false,
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'invalid' },
    },
  }
}

export function createDemoFuelViewModel() {
  return buildFuelViewModel(createDemoFuelInput())
}
