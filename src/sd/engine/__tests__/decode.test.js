import { describe, it, expect } from 'vitest'
import { extractArincBits, getArincBit, decodeBnrFromWord } from '../decode.js'
import { getRegistryEntryByBusinessId } from '../registry.js'

describe('decode', () => {
  it('getArincBit: MSB is bit 1', () => {
    expect(getArincBit(0x80000000, 1)).toBe(1)
    expect(getArincBit(0x80000000, 32)).toBe(0)
    expect(getArincBit(1, 32)).toBe(1)
  })

  it('extractArincBits reads contiguous low-order block from LSB', () => {
    const lsb = 15
    const v = 0b1010
    let w = 0
    for (let i = 0; i < 4; i += 1) {
      if ((v >> i) & 1) w |= 1 << (32 - (lsb + i))
    }
    expect(extractArincBits(w >>> 0, lsb, 4)).toBe(0b1010)
  })

  it('decodeBnrFromWord matches registry A01557 (Fuel used)', () => {
    const entry = getRegistryEntryByBusinessId('A01557')
    expect(entry).toBeTruthy()
    const raw = 5
    let word = 0
    for (let i = 0; i < entry.bits; i += 1) {
      if ((raw >> i) & 1) {
        const bitPos = entry.lsb + i
        word |= 1 << (32 - bitPos)
      }
    }
    const { engineering, valid } = decodeBnrFromWord(word >>> 0, entry)
    expect(valid).toBe(true)
    expect(engineering).toBe(50)
  })
})
