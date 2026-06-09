import { describe, it, expect } from 'vitest'
import { applyDoorOxyRules, ruleCargoLocked, ruleDisYesAt0, ruleEmergDoorClosed } from '../rules/doorOxyRules.js'
import { createDemoDoorOxyInput } from '../presenter/doorOxyPresenter.js'

describe('doorOxyRules', () => {
  it('演示输入：舱门关闭、氧气压力显示', () => {
    const r = applyDoorOxyRules(createDemoDoorOxyInput())
    expect(r.ckptOxy.text).toMatch(/\d+/)
    expect(r.ckptOxy.className).toMatch(/green/)
    expect(r.doors.lhFwdCabin.closed).toBe(true)
    expect(r.doors.fwdCargo.closed).toBe(true)
  })

  it('A02133 工程值 0：关断，压力显示 --', () => {
    const base = createDemoDoorOxyInput()
    const r = applyDoorOxyRules({
      ...base,
      params: { ...base.params, A02133: { value: 0, valid: true } },
    })
    expect(r.ckptOxy.text).toBe('--')
  })

  it('货舱锁定：工程值 1 为锁定', () => {
    expect(ruleCargoLocked({ valid: true, value: 1 })).toBe(true)
    expect(ruleCargoLocked({ valid: true, value: 0 })).toBe(false)
  })

  it('应急门 CLOSED@0', () => {
    expect(ruleEmergDoorClosed({ valid: true, value: 0 })).toBe(true)
    expect(ruleEmergDoorClosed({ valid: true, value: 1 })).toBe(false)
  })

  it('A00590 低压力：压力琥珀', () => {
    const base = createDemoDoorOxyInput()
    const r = applyDoorOxyRules({
      ...base,
      params: { ...base.params, A00590: { value: 0, valid: true } },
    })
    expect(r.ckptOxy.className).toMatch(/amber/)
  })

  it('DIS Yes@0：氧气关断参数', () => {
    expect(ruleDisYesAt0({ valid: true, value: 0 })).toBe(true)
    expect(ruleDisYesAt0({ valid: true, value: 1 })).toBe(false)
  })
})
