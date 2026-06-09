import { applyElecRules } from '../rules/elecRules.js'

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
 * @param {Parameters<typeof applyElecRules>[0]} input
 */
export function buildElecViewModel(input) {
  const rules = applyElecRules(input)
  return {
    ...rules,
    footer: mergeFooter(rules.footer),
  }
}

export function createDemoElecInput() {
  return {
    params: {
      XE_BUS_TIE_INVALID: { value: 1, valid: true },
      A00414: { value: 0, valid: true },
      A00419: { value: 0, valid: true },
      A00415: { value: 26, valid: true },
      A00420: { value: 26, valid: true },
      A00027: { value: 1, valid: true },
      A00028: { value: 1, valid: true },
      A00616: { value: 1, valid: true },
      A00618: { value: 1, valid: true },
      A00030: { value: 1, valid: true },
      A00621: { value: 1, valid: true },
      A01592: { value: 1, valid: true },
      A01599: { value: 1, valid: true },
      A02690: { value: 29, valid: true },
      A02689: { value: 78, valid: true },
      A02692: { value: 29, valid: true },
      A02691: { value: 45, valid: true },
      A01590: { value: 25, valid: true },
      A01593: { value: 115, valid: true },
      A01587: { value: 400, valid: true },
      A01597: { value: 16, valid: true },
      A01600: { value: 115, valid: true },
      A01595: { value: 400, valid: true },
      A01726: { value: 38, valid: true },
      A01727: { value: 38, valid: true },
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 03',
      gw: { mode: 'invalid' },
    },
  }
}

export function createDemoElecViewModel() {
  return buildElecViewModel(createDemoElecInput())
}
