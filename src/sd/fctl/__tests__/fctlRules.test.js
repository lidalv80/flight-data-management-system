import { describe, it, expect } from 'vitest'
import { applyFctlRules, ruleDiscFaultNotFault, ruleAvailYesAt0 } from '../rules/fctlRules.js'
import { createDemoFctlInput } from '../presenter/fctlPresenter.js'

describe('fctlRules', () => {
  it('演示输入：计算机无故障、扰流板有效', () => {
    const r = applyFctlRules(createDemoFctlInput())
    expect(r.computers.elac1.fault).toBe(false)
    expect(r.spoilers.l[0].className).toMatch(/green/)
    expect(r.aileron.lhBlueAvail).toBe(true)
  })

  it('ELAC fault：Not fault/Fault 工程值 1', () => {
    expect(ruleDiscFaultNotFault({ valid: true, value: 1 })).toBe(true)
    expect(ruleDiscFaultNotFault({ valid: true, value: 0 })).toBe(false)
  })

  it('舵面可用 Yes@0', () => {
    expect(ruleAvailYesAt0({ valid: true, value: 0 })).toBe(true)
    expect(ruleAvailYesAt0({ valid: true, value: 1 })).toBe(false)
  })

  it('副翼绿故障时标记', () => {
    const base = createDemoFctlInput()
    const r = applyFctlRules({
      ...base,
      params: { ...base.params, A01831: { value: 1, valid: true } },
    })
    expect(r.aileron.lhGreenFault).toBe(true)
  })
})
