import './SdReferenceBar.css'
import {
  getSdReferenceFile,
  openSdReferenceCompare,
  SD_REFERENCE_TITLE_BY_ID,
} from '../../sd/sdReferenceConfig.js'

/**
 * 与 BLEED 页一致：顶部工具条，新窗口打开对应 public/sd/*.png。
 * @param {{ pageId: string }} props
 */
export default function SdReferenceBar({ pageId }) {
  const file = getSdReferenceFile(pageId)
  if (!file) return null
  const title = SD_REFERENCE_TITLE_BY_ID[pageId] ?? String(pageId)

  return (
    <div className="sd-ref-bar">
      <button
        type="button"
        className="sd-ref-bar-btn"
        onClick={() => openSdReferenceCompare(pageId)}
        aria-label={`新窗口打开 ${title} 参考图`}
      >
        新窗口打开参考图
      </button>
      <span className="sd-ref-bar-hint">
        与 <code className="sd-ref-bar-code">{file}</code> 并排对照；重复点击复用同一参考窗口
      </span>
    </div>
  )
}
