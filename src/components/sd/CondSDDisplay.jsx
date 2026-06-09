import './CondSDDisplay.css'
import { createDemoCondViewModel } from '../../sd/cond/presenter/condPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

function Valve({ cx, cy, closed }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} className="sd-arc" strokeWidth={1.1} fill="none" />
      {closed ? (
        <line className="sd-line-green" x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} strokeWidth={1.3} strokeLinecap="round" />
      ) : (
        <line className="sd-line-green" x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} strokeWidth={1.3} strokeLinecap="round" />
      )}
    </g>
  )
}

function ChSelector({ cx, cy, bias }) {
  let x2 = cx
  let y2 = cy - 10
  if (bias === 'C') {
    x2 = cx - 14
    y2 = cy - 4
  } else if (bias === 'H') {
    x2 = cx + 14
    y2 = cy - 4
  }
  return (
    <g>
      <text className="sd-val-green" x={cx - 20} y={cy + 4} fontSize={10} fontWeight="700">
        C
      </text>
      <text className="sd-val-green" x={cx + 10} y={cy + 4} fontSize={10} fontWeight="700">
        H
      </text>
      <line className="sd-line-green" x1={cx} y1={cy} x2={x2} y2={y2} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  )
}

function ZoneCol({ x, title, zone }) {
  const { actual, target, tavBias, trimClosed } = zone
  return (
    <g>
      <text className="sd-label-w" x={x} y="100" textAnchor="middle" fontSize="10" fontWeight="700">
        {title}
      </text>
      <text x={x} y="126" textAnchor="middle" fontSize="18" fontWeight="700">
        <tspan className={actual.className}>{actual.text}</tspan>
      </text>
      <text x={x} y="152" textAnchor="middle" fontSize="12" fontWeight="700">
        <tspan className={target.className}>{target.text}</tspan>
      </text>
      <ChSelector cx={x} cy={174} bias={tavBias} />
      <Valve cx={x} cy={200} closed={trimClosed} />
      <line className="sd-line-green" x1={x} y1={211} x2={x} y2={228} strokeWidth={1.3} />
    </g>
  )
}

function CargoCell({ x, y, label, cell }) {
  const { actual, target, valveOpen, lowerValveOpen } = cell
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width="120" height="40" className="sd-arc" strokeWidth={1} fill="none" rx={1} />
      <text className="sd-label-w" x="60" y="16" textAnchor="middle" fontSize={9} fontWeight="700">
        {label}
      </text>
      <text x="60" y="32" textAnchor="middle" fontSize="12" fontWeight="700">
        <tspan className={actual.className}>{actual.text}</tspan>
      </text>
      <Valve cx="134" cy="22" closed={!valveOpen} />
      <text x="60" y="58" textAnchor="middle" fontSize="11" fontWeight="700">
        <tspan className={target.className}>{target.text}</tspan>
      </text>
      <Valve cx="60" cy="78" closed={!lowerValveOpen} />
    </g>
  )
}

/**
 * ECAM COND：buildCondViewModel
 */
export default function CondSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoCondViewModel()
  const { zones, hotAir, cargo, footer } = vm

  return (
    <div
      className={['cond-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="COND" />
      <svg viewBox="0 0 520 640" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="COND SD">
        <rect width="520" height="640" fill="#000000" />

        <text className="sd-label-w" x="16" y="28" fontSize="15" fontWeight="700">
          COND
        </text>
        <line x1="12" y1="32" x2="88" y2="32" stroke="#ffffff" strokeWidth={1.2} />

        <text x="504" y="26" textAnchor="end" fontSize="10">
          <tspan className="sd-title-cyan" fontWeight="700">
            TEMP
          </tspan>
          <tspan className="sd-label-w"> : °C</tspan>
        </text>

        <path
          className="sd-arc"
          strokeWidth={1.1}
          fill="none"
          d="M 70 88 L 450 88 L 462 118 L 452 168 L 270 182 L 88 168 L 70 138 Z"
        />

        <ZoneCol x={140} title="CKPT" zone={zones.ckpt} />
        <ZoneCol x={260} title="FWD" zone={zones.fwd} />
        <ZoneCol x={380} title="AFT" zone={zones.aft} />

        <line className="sd-line-green" x1="90" y1="228" x2="430" y2="228" strokeWidth={1.4} />
        <line className="sd-line-green" x1="140" y1="228" x2="140" y2="204" strokeWidth={1.3} />
        <line className="sd-line-green" x1="260" y1="228" x2="260" y2="204" strokeWidth={1.3} />
        <line className="sd-line-green" x1="380" y1="228" x2="380" y2="204" strokeWidth={1.3} />

        <Valve cx={410} cy={228} closed={hotAir.mainValveClosed} />
        <text className="sd-label-w" x="432" y="232" fontSize="9" fontWeight="700">
          HOT AIR
        </text>

        <CargoCell x={72} y={268} label="FWD" cell={cargo.fwd} />
        <CargoCell x={288} y={268} label="AFT" cell={cargo.aft} />

        <line className="sd-line-green" x1="192" y1="360" x2="380" y2="360" strokeWidth={1.2} />
        <Valve cx={402} cy={360} closed={!hotAir.available} />
        <text className="sd-label-w" x="418" y="364" fontSize="9" fontWeight="700">
          HOT AIR
        </text>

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
