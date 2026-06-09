import { applyFctlRules } from '../rules/fctlRules.js'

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
 * @param {Parameters<typeof applyFctlRules>[0]} input
 */
export function buildFctlViewModel(input) {
  const rules = applyFctlRules(input)
  return {
    ...rules,
    footer: mergeFooter(rules.footer),
  }
}

function n(v) {
  return { value: v, valid: true }
}

/** 工程值直接用 LSB（×0.08789°） */
export function createDemoFctlInput() {
  return {
    params: {
      A00756: n(0),
      A00760: n(0),
      A01828: n(0),
      A01829: n(0),
      A01830: n(0),
      A01831: n(0),
      A01832: n(0),
      A01844: n(0),
      A01888: n(0),
      A01889: n(-80),
      A01890: n(0),
      A01891: n(0),
      A01892: n(0),
      A01893: n(0),
      A02308: n(0),
      A02309: n(0),
      A02310: n(0),
      A02311: n(0),
      A02312: n(0),
      A02322: n(0),
      A02368: n(0),
      A02369: n(0),
      A02370: n(0),
      A02371: n(0),
      A02372: n(0),
      A02373: n(0),
      A02417: n(0),
      A02420: n(0),
      A02436: n(0),
      A02440: n(0),
      A02444: n(0),
      A02563: n(0),
      A02564: n(1),
      A02566: n(0),
      A02567: n(1),
      A02569: n(0),
      A02570: n(1),
      A02572: n(0),
      A02573: n(1),
      A02575: n(0),
      A02576: n(1),
    },
    footer: {
      tatText: '7',
      satText: '7',
      utcText: '02 H 02',
      gw: { mode: 'value', text: '61200' },
    },
  }
}

export function createDemoFctlViewModel() {
  return buildFctlViewModel(createDemoFctlInput())
}
