/**
 * ARINC 429 单字译码（BNR/DIS）。
 * 位编号：bit 1 为字的高位（与 Excel「LSB」字段一致的 1..32 惯例）。
 *
 * 注：完整 SSM/奇偶校验未建模时，由上层设置 valid=false。
 */

/**
@param {number} word32 无符号 32 位
@param {number} bitOneBased 1..32
 */
export function getArincBit(word32, bitOneBased) {
  if (bitOneBased < 1 || bitOneBased > 32) return 0
  return (word32 >>> (32 - bitOneBased)) & 1
}

/**
 * 从连续位块读取无符号整数，LSB 位于 bitOneBased。
 * @param {number} word32
 * @param {number} lsbOneBased
 * @param {number} bitCount
 */
export function extractArincBits(word32, lsbOneBased, bitCount) {
  let v = 0
  for (let i = 0; i < bitCount; i += 1) {
    v |= getArincBit(word32, lsbOneBased + i) << i
  }
  return v >>> 0
}

function signExtend(value, bitCount) {
  const signBit = 1 << (bitCount - 1)
  if ((value & signBit) === 0) return value
  return value - (1 << bitCount)
}

/**
 * @param {number} word32
 * @param {import('./types.js').RegistryEntry & { bits:number|null, lsb:number|null }} entry
 */
export function decodeBnrFromWord(word32, entry) {
  const bits = entry.bits
  const lsb = entry.lsb
  if (bits == null || lsb == null || bits <= 0) {
    return { raw: null, engineering: null, valid: false }
  }
  let raw = extractArincBits(word32, lsb, bits)
  if (entry.signBit) raw = signExtend(raw, bits)
  const scale = entry.resolution * 10 ** (entry.tensExponent ?? 0)
  const engineering = raw * scale
  return { raw, engineering, valid: true }
}

/**
 * @param {number} word32
 * @param {import('./types.js').RegistryEntry & { bits:number|null, lsb:number|null }} entry
 */
export function decodeDisFromWord(word32, entry) {
  const bits = entry.bits
  const lsb = entry.lsb
  if (bits == null || lsb == null || bits <= 0) {
    return { raw: null, engineering: null, valid: false }
  }
  const raw = extractArincBits(word32, lsb, bits)
  return { raw, engineering: raw, valid: true }
}

/**
 * @param {number} word32
 * @param {import('./types.js').RegistryEntry} entry
 */
export function decodeFromWord(word32, entry) {
  const t = String(entry.paraType || '').toUpperCase()
  if (t === 'BNR') return decodeBnrFromWord(word32, entry)
  if (t === 'DIS' || t === 'DISC') return decodeDisFromWord(word32, entry)
  return { raw: null, engineering: null, valid: false }
}
