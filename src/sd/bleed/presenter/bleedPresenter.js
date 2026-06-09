import { applyBleedRules } from '../rules/bleedRules.js'

/** 下半圆：出口高温 150–270 °C（与原单表一致） */
function needleFromHot(outletTempRounded, min = 150, max = 270) {
  const v = Math.max(min, Math.min(max, outletTempRounded))
  return 40 + ((v - min) / (max - min)) * 100
}

/** 上半圆：低温侧约 10–45 °C（派生冷端） */
function needleFromCold(coldRounded, min = 10, max = 45) {
  const v = Math.max(min, Math.min(max, coldRounded))
  return 40 + ((v - min) / (max - min)) * 100
}

function toVmSide(sideRules, xCenter) {
  const hot = Number(sideRules.heatex.hotText) || 150
  const cold = Number(sideRules.heatex.coldText) || 19
  return {
    ...sideRules,
    needleAngleCold: needleFromCold(cold),
    needleAngleHot: needleFromHot(hot),
    xCenter,
  }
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
 * @param {Parameters<typeof applyBleedRules>[0]} input
 */
export function buildBleedViewModel(input) {
  const rules = applyBleedRules(input)
  const f = mergeFooter(rules.footer)
  return {
    side1: toVmSide(rules.side1, 130),
    side2: toVmSide(rules.side2, 390),
    center: rules.center,
    footer: f,
  }
}

export function createDemoBleedInput() {
  return {
    params: {
      A00958: { value: 22, valid: true },
      A01234: { value: 22, valid: true },
      A00959: { value: 113, valid: true },
      A01235: { value: 150, valid: true },
      A00895: { value: 1, valid: true },
      A01171: { value: 1, valid: true },
      A00962: { value: 1, valid: true },
      A01238: { value: 1, valid: true },
      A00593: { value: 1, valid: true },
      A02286: { value: 0, valid: true },
      A00105: { value: 0, valid: true },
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

export function createDemoBleedViewModel() {
  return buildBleedViewModel(createDemoBleedInput())
}
