import { applyApuRules } from '../rules/apuRules.js'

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
 * @param {Parameters<typeof applyApuRules>[0]} input
 */
export function buildApuViewModel(input) {
  const rules = applyApuRules(input)
  return {
    ...rules,
    footer: mergeFooter(rules.footer),
  }
}

export function createDemoApuInput() {
  return {
    params: {
      A00307: { value: 99.5, valid: true },
      A00263: { value: 520, valid: true },
      A00243: { value: 2.4, valid: true },
      XAPU_BLEED_OPEN: { value: 0, valid: true },
      A00256: { value: 0, valid: true },
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 04',
      gw: { mode: 'invalid' },
    },
  }
}

export function createDemoApuViewModel() {
  return buildApuViewModel(createDemoApuInput())
}
