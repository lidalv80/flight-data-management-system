import './DoorOxySDDisplay.css'
import { createDemoDoorOxyViewModel } from '../../sd/doorOxy/presenter/doorOxyPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

const BODY_PATH =
  'M 260 96 C 345 96 408 168 408 278 C 408 388 345 462 260 462 C 175 462 112 388 112 278 C 112 168 175 96 260 96 Z'

/** @type {Record<string, { x: number; y: number; w: number; h: number; slide?: 'L' | 'R' | 'off' }>} */
const DOOR_LAYOUT = {
  ckptHatch: { x: 246, y: 110, w: 28, h: 12, slide: 'off' },
  lhFwdCabin: { x: 106, y: 168, w: 12, h: 44, slide: 'L' },
  rhFwdCabin: { x: 402, y: 168, w: 12, h: 44, slide: 'R' },
  lhAftCabin: { x: 106, y: 268, w: 12, h: 44, slide: 'L' },
  rhAftCabin: { x: 402, y: 268, w: 12, h: 44, slide: 'R' },
  rhFwdEmerg: { x: 405, y: 205, w: 9, h: 30, slide: 'R' },
  rhAftEmerg: { x: 405, y: 333, w: 9, h: 30, slide: 'R' },
}

/** @type {{ key: string; x: number; y: number; w: number; h: number }[]} */
const INTERNAL_LAYOUT = [
  { key: 'fwdCargo', x: 294, y: 162, w: 16, h: 18 },
  { key: 'aftCargo', x: 294, y: 188, w: 16, h: 18 },
  { key: 'bulkCargo', x: 294, y: 214, w: 16, h: 18 },
  { key: 'fwdAvionics', x: 294, y: 240, w: 16, h: 18 },
  { key: 'lhAvionics', x: 294, y: 266, w: 16, h: 18 },
  { key: 'rhAvionics', x: 294, y: 292, w: 16, h: 18 },
  { key: 'aftAvionics', x: 294, y: 318, w: 16, h: 18 },
]

function DoorRect({ def, closed, showSlide }) {
  const { x, y, w, h, slide } = def
  const cls = closed ? 'door-fill-ok' : 'door-fill-warn'
  let slideEl = null
  if (showSlide && slide && slide !== 'off') {
    const tx = slide === 'L' ? x - 22 : x + w + 2
    const ty = y + h * 0.55
    slideEl = (
      <text className="door-slide-w" x={tx} y={ty}>
        SLIDE
      </text>
    )
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={cls} rx={1} />
      {slideEl}
    </g>
  )
}

/**
 * ECAM DOOR/OXY：由 `buildDoorOxyViewModel` 驱动。
 */
export default function DoorOxySDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoDoorOxyViewModel()
  const { ckptOxy, doors, footer } = vm

  return (
    <div
      className={['door-oxy-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="DOOR_OXY" />
      <svg viewBox="0 0 520 640" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="DOOR OXY SD">
        <rect width="520" height="640" fill="#000000" />

        <text className="sd-label-w" x="16" y="28" fontSize="15" fontWeight="700">
          DOOR/OXY
        </text>
        <line x1="12" y1="32" x2="120" y2="32" stroke="#ffffff" strokeWidth="1.2" />

        <text className="sd-label-w" x="400" y="22" textAnchor="end" fontSize="9" fontWeight="700">
          CKPT OXY
        </text>
        <text className={ckptOxy.className} x="400" y="40" textAnchor="end" fontSize="17" fontWeight="700">
          {ckptOxy.text}
        </text>
        <text className="sd-unit-cyan" x="412" y="40" fontSize="9">
          PSI
        </text>

        <path className="sd-arc" d={BODY_PATH} strokeWidth={1.15} fill="none" />

        <line className="sd-line-green" x1="92" y1="248" x2="170" y2="268" strokeWidth={1.2} />
        <line className="sd-line-green" x1="428" y1="248" x2="350" y2="268" strokeWidth={1.2} />

        {Object.entries(DOOR_LAYOUT).map(([key, def]) => {
          const d = doors[key]
          if (!d) return null
          return <DoorRect key={key} def={def} closed={d.closed} showSlide={d.showSlide} />
        })}

        {INTERNAL_LAYOUT.map(({ key, x, y, w, h }) => {
          const d = doors[key]
          if (!d) return null
          const cls = d.closed ? 'door-fill-ok' : 'door-fill-warn'
          return <rect key={key} x={x} y={y} width={w} height={h} className={cls} rx={1} />
        })}

        <rect x="8" y="498" width="504" height="92" fill="none" stroke="#ffffff" strokeWidth={1.1} />
        <line x1="172" y1="498" x2="172" y2="590" stroke="#ffffff" strokeWidth={1} />
        <line x1="348" y1="498" x2="348" y2="590" stroke="#ffffff" strokeWidth={1} />

        <text className="sd-unit-cyan" x="16" y="528" fontSize="10">
          TAT
        </text>
        <text className="sd-val-green" x="48" y="528" fontSize="12" fontWeight="700">
          {footer.tatText}
        </text>
        <text className="sd-unit-cyan" x="62" y="528" fontSize="9">
          °C
        </text>
        <text className="sd-unit-cyan" x="16" y="548" fontSize="10">
          SAT
        </text>
        <text className="sd-val-green" x="48" y="548" fontSize="12" fontWeight="700">
          {footer.satText}
        </text>
        <text className="sd-unit-cyan" x="62" y="548" fontSize="9">
          °C
        </text>

        <text className="sd-val-green" x={260} y="552" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>

        <text className="sd-unit-cyan" x="364" y="546" fontSize="10">
          GW
        </text>
        {footer.gw.mode === 'invalid' ? (
          <text className="sd-invalid" x="396" y="546" fontSize="14" fontWeight="700">
            --
          </text>
        ) : (
          <text className="sd-val-green" x="396" y="546" fontSize="14" fontWeight="700">
            {footer.gw.text}
          </text>
        )}
        <text className="sd-unit-cyan" x="438" y="546" fontSize="9">
          KG
        </text>
      </svg>
    </div>
  )
}
