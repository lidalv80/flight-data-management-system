import { applyWheelRules } from '../rules/wheelRules.js'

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
 * @param {Parameters<typeof applyWheelRules>[0]} input
 */
export function buildWheelViewModel(input) {
  const rules = applyWheelRules(input)
  return {
    ...rules,
    footer: mergeFooter(rules.footer),
  }
}

export function createDemoWheelInput() {
  return {
    params: {
      A00162: { value: 0, valid: true },
      A00164: { value: 1, valid: true },
      A00376: { value: 0, valid: true },
      A00377: { value: 0, valid: true },
      A00378: { value: 0, valid: true },
      A00379: { value: 0, valid: true },
      A00440: { value: 52, valid: true },
      A00441: { value: 48, valid: true },
      A00442: { value: 54, valid: true },
      A00443: { value: 50, valid: true },
      A00455: { value: 0, valid: true },
      A00457: { value: 0, valid: true },
      A01581: { value: 1, valid: true },
      A01583: { value: 0, valid: true },
      A01853: { value: 0, valid: true },
      A01855: { value: 0, valid: true },
      A01857: { value: 1, valid: true },
      A01865: { value: 0, valid: true },
      A01879: { value: 0, valid: true },
      A02052: { value: 0, valid: true },
      A02058: { value: 0, valid: true },
      A02060: { value: 1, valid: true },
      A02064: { value: 0, valid: true },
      A02068: { value: 0, valid: true },
      A02079: { value: 0, valid: true },
      A02333: { value: 0, valid: true },
      A02335: { value: 0, valid: true },
      A02337: { value: 1, valid: true },
      A02341: { value: 0, valid: true },
      A02345: { value: 0, valid: true },
      A02359: { value: 0, valid: true },
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'value', text: '61200' },
    },
  }
}

export function createDemoWheelViewModel() {
  return buildWheelViewModel(createDemoWheelInput())
}
