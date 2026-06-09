import { describe, it, expect } from 'vitest'
import { applyWheelRules, ruleDiscState1, ruleAutobrakeChannelFault } from '../rules/wheelRules.js'
import { createDemoWheelInput } from '../presenter/wheelPresenter.js'

describe('wheelRules', () => {
  it('演示输入：起落架放下锁定、刹车温绿色', () => {
    const r = applyWheelRules(createDemoWheelInput())
    expect(r.gear.nose.lockedDown).toBe(true)
    expect(r.gear.nose.amber).toBe(false)
    expect(r.brakes.t1.className).toMatch(/green/)
    expect(r.antiskid.on).toBe(true)
  })

  it('放下锁定：工程值 1', () => {
    expect(ruleDiscState1({ valid: true, value: 1 })).toBe(true)
    expect(ruleDiscState1({ valid: true, value: 0 })).toBe(false)
  })

  it('AUTO BRK NOT FAULT：工程值 1 为通道故障', () => {
    expect(ruleAutobrakeChannelFault({ valid: true, value: 0 })).toBe(false)
    expect(ruleAutobrakeChannelFault({ valid: true, value: 1 })).toBe(true)
    expect(ruleAutobrakeChannelFault({ valid: false, value: 0 })).toBe(true)
  })

  it('前轮未锁定时琥珀', () => {
    const base = createDemoWheelInput()
    const r = applyWheelRules({
      ...base,
      params: { ...base.params, A02060: { value: 0, valid: true } },
    })
    expect(r.gear.nose.amber).toBe(true)
  })
})
