/**
 * SD 各页面对应 `public/sd/` 参考 PNG（与 doc/SD仪表与图片文件名对照.md 一致）。
 * 用于「新窗口打开参考图」与还原页图片映射。
 */

export const SD_REFERENCE_FILE_BY_ID = {
  ENGINE: 'engine.png',
  BLEED: 'bleed.png',
  CAB_PRESS: 'cab_press.png',
  ELEC: 'elec.png',
  HYD: 'hyd.png',
  FUEL: 'fuel.png',
  APU: 'apu.png',
  COND: 'cond.png',
  DOOR_OXY: 'door_oxy.png',
  WHEEL: 'wheel.png',
  F_CTL: 'f_ctl.png',
}

/** 参考弹窗标题与页眉展示名 */
export const SD_REFERENCE_TITLE_BY_ID = {
  ENGINE: 'ENGINE',
  BLEED: 'BLEED',
  CAB_PRESS: 'CAB PRESS',
  ELEC: 'ELEC',
  HYD: 'HYD',
  FUEL: 'FUEL',
  APU: 'APU',
  COND: 'COND',
  DOOR_OXY: 'DOOR/OXY',
  WHEEL: 'WHEEL',
  F_CTL: 'F/CTL',
}

const SAFE_REF_FILE = /^[a-z0-9_-]+\.png$/i

export function getSdReferenceFile(pageId) {
  return SD_REFERENCE_FILE_BY_ID[pageId] ?? null
}

/**
 * 在新窗口打开通用参考图页（与主界面矢量页并排对照）。
 * @param {keyof typeof SD_REFERENCE_FILE_BY_ID} pageId
 */
export function openSdReferenceCompare(pageId) {
  const file = SD_REFERENCE_FILE_BY_ID[pageId]
  if (!file || typeof window === 'undefined') return
  const title = SD_REFERENCE_TITLE_BY_ID[pageId] ?? String(pageId)
  const params = new URLSearchParams({ file, title })
  const url = `${window.location.origin}/sd/ref-compare.html?${params.toString()}`
  window.open(url, `sdRef-${pageId}`, 'noopener,noreferrer,width=680,height=900')
}

/** 校验参考文件名是否在白名单内 */
export function sanitizeSdReferenceFilename(name) {
  if (typeof name !== 'string' || !SAFE_REF_FILE.test(name)) return null
  const lower = name.toLowerCase()
  for (const f of Object.values(SD_REFERENCE_FILE_BY_ID)) {
    if (f.toLowerCase() === lower) return f
  }
  return null
}
