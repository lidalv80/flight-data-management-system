/**
 * @typedef {Object} RegistryEntry
 * @property {number} excelRow
 * @property {string} businessId
 * @property {string} busCode
 * @property {string} busName
 * @property {number|null} label
 * @property {number|null} lsb
 * @property {string} parameterName
 * @property {string} paraType
 * @property {number|null} bits
 * @property {boolean} signBit
 * @property {number} resolution
 * @property {number} tensExponent
 * @property {string} units
 * @property {string} state0
 * @property {string} state1
 */

/**
 * @typedef {Object} ParamSample
 * @property {number|null} value
 * @property {boolean} [valid=true]
 */

/**
 * @typedef {Object} EngineTemporalFlags
 * @property {boolean} [fuelFlow1InvalidOver1Min]
 * @property {boolean} [fuelFlow2InvalidOver1Min]
 * @property {boolean} [oilPsiBlinkEng1]
 * @property {boolean} [oilPsiBlinkEng2]
 */

/**
 * @typedef {Object} EngineParamSnapshot
 * @property {Record<string, ParamSample>} [params]
 */

export {}
