import './CabPressSDDisplay.css'
import { createDemoCabPressViewModel } from '../../sd/cabPress/presenter/cabPressPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

function hemiArc(cx, cyC, r) {
  const xl = cx - r
  const xr = cx + r
  return `M ${xl} ${cyC} A ${r} ${r} 0 0 1 ${xr} ${cyC}`
}

function needleEnd(cx, cyPivot, len, angleDegMath) {
  const rad = (angleDegMath * Math.PI) / 180
  return { x2: cx + len * Math.cos(rad), y2: cyPivot - len * Math.sin(rad) }
}

function Gauge({ cx, cyC, r, needleDeg, labels, unitPair, digital, redSweepStartDeg = 125 }) {
  const yP = cyC + r
  const len = r - 6
  const need = needleEnd(cx, yP, len, needleDeg)
  const redStart = (redSweepStartDeg * Math.PI) / 180
  const rx2 = cx + r * Math.cos(redStart)
  const ry2 = cyC - r * Math.sin(redStart)
  return (
    <g>
      <path className="sd-arc" d={hemiArc(cx, cyC, r)} strokeWidth={1.3} />
      <path
        className="sd-limit-red"
        d={`M ${cx + (r - 10) * Math.cos(redStart)} ${cyC - (r - 10) * Math.sin(redStart)} L ${rx2} ${ry2}`}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {labels.map(([lx, ly, txt]) => (
        <text key={`${lx}-${ly}-${txt}`} className="sd-label-w" x={lx} y={ly} fontSize={9}>
          {txt}
        </text>
      ))}
      <line className="sd-line-green" x1={cx} y1={yP} x2={need.x2} y2={need.y2} strokeWidth={1.5} strokeLinecap="round" />
      <text x={cx} y={yP + 26} textAnchor="middle" fontSize={13} fontWeight="700" className={digital.className}>
        {digital.text}
      </text>
      <text className="sd-label-w" x={cx + r + 14} y={cyC - 4} fontSize={11} fontWeight="700">
        {unitPair[0]}
      </text>
      <text className="sd-unit-cyan" x={cx + r + 14} y={cyC + 10} fontSize={9}>
        {unitPair[1]}
      </text>
    </g>
  )
}

function VsGauge({ cx, cyC, r, needleDeg, digital }) {
  const yP = cyC + r
  const len = r - 5
  const need = needleEnd(cx, yP, len, needleDeg)
  return (
    <g>
      <path className="sd-arc" d={hemiArc(cx, cyC, r)} strokeWidth={1.2} />
      <text className="sd-label-w" x={cx - r - 4} y={cyC + 6} textAnchor="end" fontSize={8}>
        -2
      </text>
      <text className="sd-label-w" x={cx + r + 4} y={cyC + 6} fontSize={8}>
        2
      </text>
      <text className="sd-unit-cyan" x={cx} y={cyC - r - 4} textAnchor="middle" fontSize={9} fontWeight="700">
        V/S
      </text>
      <line className="sd-line-green" x1={cx} y1={yP} x2={need.x2} y2={need.y2} strokeWidth={1.4} strokeLinecap="round" />
      <text x={cx} y={yP + 22} textAnchor="middle" fontSize={12} fontWeight="700" className={digital.className}>
        {digital.text}
      </text>
      <text className="sd-unit-cyan" x={cx} y={yP + 36} textAnchor="middle" fontSize={8}>
        ×100 FT/MIN
      </text>
    </g>
  )
}

function OfvGauge({ cx, cyC, r, needleDeg, digital }) {
  const yP = cyC + r
  const len = r - 5
  const need = needleEnd(cx, yP, len, needleDeg)
  return (
    <g>
      <path className="sd-arc" d={hemiArc(cx, cyC, r)} strokeWidth={1.2} />
      <text className="sd-label-w" x={cx - r} y={yP + 14} textAnchor="middle" fontSize={8}>
        0
      </text>
      <text className="sd-label-w" x={cx + r} y={yP + 14} textAnchor="middle" fontSize={8}>
        100
      </text>
      <text className="sd-unit-cyan" x={cx} y={cyC - r - 2} textAnchor="middle" fontSize={9} fontWeight="700">
        OFV
      </text>
      <line className="sd-line-green" x1={cx} y1={yP} x2={need.x2} y2={need.y2} strokeWidth={1.4} strokeLinecap="round" />
      <text x={cx} y={yP + 24} textAnchor="middle" fontSize={12} fontWeight="700" className={digital.className}>
        {digital.text}%
      </text>
    </g>
  )
}

/**
 * ECAM CAB PRESS：buildCabPressViewModel
 */
export default function CabPressSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoCabPressViewModel()
  const { cabAlt, deltaP, vs, ldgElev, ofv, footer } = vm

  return (
    <div
      className={['cab-press-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="CAB_PRESS" />
      <svg viewBox="0 0 520 600" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="CAB PRESS SD">
        <rect width="520" height="600" fill="#000000" />

        <text className="sd-label-w" x="260" y="28" textAnchor="middle" fontSize="15" fontWeight="700">
          CAB PRESS
        </text>
        <line x1="190" y1="32" x2="330" y2="32" stroke="#ffffff" strokeWidth={1.2} />

        <Gauge
          cx={140}
          cyC={118}
          r={54}
          needleDeg={cabAlt.needleDeg}
          redSweepStartDeg={125}
          labels={[
            [86, 178, '0'],
            [196, 178, '5'],
          ]}
          unitPair={['CAB ALT', '1000FT']}
          digital={{ text: cabAlt.text, className: cabAlt.className }}
        />

        <Gauge
          cx={380}
          cyC={118}
          r={54}
          needleDeg={deltaP.needleDeg}
          redSweepStartDeg={125}
          labels={[
            [328, 178, '0'],
            [438, 178, '8'],
          ]}
          unitPair={['ΔP', 'PSI']}
          digital={{ text: deltaP.text, className: deltaP.className }}
        />

        <VsGauge cx={260} cyC={268} r={42} needleDeg={vs.needleDeg} digital={{ text: vs.text, className: vs.className }} />

        <text className="sd-unit-cyan" x="24" y="372" fontSize="10" fontWeight="700">
          LDG ELEV
        </text>
        {ldgElev.mode === 'auto' ? (
          <>
            <text className="sd-val-green" x="100" y="372" fontSize="12" fontWeight="700">
              AUTO
            </text>
            <text x="200" y="372" fontSize="12" fontWeight="700">
              <tspan className={ldgElev.sub.className}>{ldgElev.sub.text}</tspan>
              <tspan className="sd-unit-cyan"> FT</tspan>
            </text>
          </>
        ) : (
          <text x="100" y="372" fontSize="12" fontWeight="700">
            <tspan className={ldgElev.className}>{ldgElev.text}</tspan>
            <tspan className="sd-unit-cyan"> FT</tspan>
          </text>
        )}

        <OfvGauge cx={260} cyC={458} r={40} needleDeg={ofv.needleDeg} digital={{ text: ofv.text, className: ofv.className }} />

        <rect x="8" y="528" width="504" height="62" fill="none" stroke="#ffffff" strokeWidth={1.1} />
        <line x1="172" y1="528" x2="172" y2="590" stroke="#ffffff" strokeWidth={1} />
        <line x1="348" y1="528" x2="348" y2="590" stroke="#ffffff" strokeWidth={1} />

        <text className="sd-label-w" x="16" y="552" fontSize="10">
          TAT
        </text>
        <text className="sd-val-green" x="48" y="552" fontSize="12" fontWeight="700">
          {footer.tatText}
        </text>
        <text className="sd-unit-cyan" x="62" y="552" fontSize="9">
          °C
        </text>
        <text className="sd-label-w" x="16" y="570" fontSize="10">
          SAT
        </text>
        <text className="sd-val-green" x="48" y="570" fontSize="12" fontWeight="700">
          {footer.satText}
        </text>
        <text className="sd-unit-cyan" x="62" y="570" fontSize="9">
          °C
        </text>

        <text className="sd-val-green" x={260} y="564" textAnchor="middle" fontSize="14" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>

        <text className="sd-label-w" x="364" y="560" fontSize="10">
          GW
        </text>
        {footer.gw.mode === 'invalid' ? (
          <text className="sd-invalid" x="396" y="560" fontSize="14" fontWeight="700">
            --
          </text>
        ) : (
          <text className="sd-val-green" x="396" y="560" fontSize="14" fontWeight="700">
            {footer.gw.text}
          </text>
        )}
        <text className="sd-unit-cyan" x="438" y="560" fontSize="9">
          KG
        </text>
      </svg>
    </div>
  )
}
