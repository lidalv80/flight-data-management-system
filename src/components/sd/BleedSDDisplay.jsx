import './BleedSDDisplay.css'
import { createDemoBleedViewModel } from '../../sd/bleed/presenter/bleedPresenter.js'
import BleedSchematicStatic from './bleed/BleedSchematicStatic.jsx'
import BleedSchematicDynamic from './bleed/BleedSchematicDynamic.jsx'
import { BLEED_VIEWBOX, BLEED_FOOTER_TOP, BLEED_FOOTER_H } from './bleed/bleedLayout.js'
import SdReferenceBar from './SdReferenceBar.jsx'

/**
 * BLEED SD：静态 path 原理图 + 动态 ViewModel  overlay。
 */
export default function BleedSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoBleedViewModel()
  const { side1, side2, center, footer } = vm
  const { w, h } = BLEED_VIEWBOX
  const tatY = BLEED_FOOTER_TOP + 30
  const satY = BLEED_FOOTER_TOP + 50
  const utcY = BLEED_FOOTER_TOP + 54
  const gwY = BLEED_FOOTER_TOP + 48

  return (
    <div
      className={['bleed-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="BLEED" />

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="block h-auto w-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="BLEED SD"
      >
        <rect width={w} height={h} fill="#000000" />

        <text className="sd-label-w" x="16" y="28" fontSize="15" fontWeight="700">
          BLEED
        </text>
        <line x1="12" y1="32" x2="88" y2="32" stroke="#ffffff" strokeWidth="1.2" />

        <BleedSchematicStatic />
        <BleedSchematicDynamic side1={side1} side2={side2} center={center} />

        <rect className="bleed-footer-grid" x="8" y={BLEED_FOOTER_TOP} width="504" height={BLEED_FOOTER_H} fill="none" />
        <line className="bleed-footer-grid" x1="172" y1={BLEED_FOOTER_TOP} x2="172" y2={BLEED_FOOTER_TOP + BLEED_FOOTER_H} />
        <line className="bleed-footer-grid" x1="348" y1={BLEED_FOOTER_TOP} x2="348" y2={BLEED_FOOTER_TOP + BLEED_FOOTER_H} />

        <text className="sd-label-w" x="16" y={tatY} fontSize="10">
          TAT
        </text>
        <text className="sd-val-green" x="48" y={tatY} fontSize="12" fontWeight="700">
          {footer.tatText}
        </text>
        <text className="sd-unit-cyan" x="62" y={tatY} fontSize="9">
          °C
        </text>
        <text className="sd-label-w" x="16" y={satY} fontSize="10">
          SAT
        </text>
        <text className="sd-val-green" x="48" y={satY} fontSize="12" fontWeight="700">
          {footer.satText}
        </text>
        <text className="sd-unit-cyan" x="62" y={satY} fontSize="9">
          °C
        </text>

        <text className="sd-val-green" x={260} y={utcY} textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>

        <text className="sd-label-w" x="364" y={gwY} fontSize="10">
          GW
        </text>
        {footer.gw.mode === 'invalid' ? (
          <text className="sd-invalid" x="396" y={gwY} fontSize="14" fontWeight="700">
            --
          </text>
        ) : (
          <text className="sd-val-green" x="396" y={gwY} fontSize="14" fontWeight="700">
            {footer.gw.text}
          </text>
        )}
        <text className="sd-unit-cyan" x="438" y={gwY} fontSize="9">
          KG
        </text>
      </svg>
    </div>
  )
}
