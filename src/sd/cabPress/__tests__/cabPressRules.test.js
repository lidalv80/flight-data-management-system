import { describe, it, expect } from 'vitest'
import { applyCabPressRules } from '../rules/cabPressRules.js'

describe('cabPressRules', () => {
  it('有效参量时各通道为 ok', () => {
    const r = applyCabPressRules({
      params: {
        XCAB_ALT_FT: { value: 5000, valid: true },
        XCAB_DP_PSI: { value: 8.0, valid: true },
        XCAB_VS_FPM: { value: 120, valid: true },
        XCAB_LDG_AUTO: { value: 1, valid: true },
        XCAB_LDG_FT: { value: 72, valid: true },
        XCAB_OFV_PCT: { value: 50, valid: true },
      },
    })
    expect(r.cabAlt.mode).toBe('ok')
    expect(r.deltaP.mode).toBe('ok')
    expect(r.vs.mode).toBe('ok')
    expect(r.ldgElev.mode).toBe('auto')
    expect(r.ofv.mode).toBe('ok')
  })

  it('着陆标高手动时显示高度数字', () => {
    const r = applyCabPressRules({
      params: {
        XCAB_ALT_FT: { value: 1000, valid: true },
        XCAB_DP_PSI: { value: 2, valid: true },
        XCAB_VS_FPM: { value: 0, valid: true },
        XCAB_LDG_AUTO: { value: 0, valid: true },
        XCAB_LDG_FT: { value: 2090, valid: true },
        XCAB_OFV_PCT: { value: 80, valid: true },
      },
    })
    expect(r.ldgElev.mode).toBe('manual')
    expect(r.ldgElev.text).toBe('2090')
  })
})
