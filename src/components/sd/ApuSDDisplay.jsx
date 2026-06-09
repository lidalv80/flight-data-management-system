import './ApuSDDisplay.css'
import { createDemoApuViewModel } from '../../sd/apu/presenter/apuPresenter.js'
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
      <path className="sd-limit-red" d={`M ${cx + (r - 10) * Math.cos(redStart)} ${cyC - (r - 10) * Math.sin(redStart)} L ${rx2} ${ry2}`} strokeWidth={2.5} strokeLinecap="round" />
      {labels.map(([lx, ly, txt]) => (
        <text key={txt} className="sd-label-w" x={lx} y={ly} fontSize={9}>
          {txt}
        </text>
      ))}
      <line className="sd-line-green" x1={cx} y1={yP} x2={need.x2} y2={need.y2} strokeWidth={1.5} strokeLinecap="round" />
      <text x={cx} y={yP + 28} textAnchor="middle" fontSize={14} fontWeight="700" className={digital.className}>
        {digital.text}
      </text>
      <text className="sd-label-w" x={cx + r + 18} y={cyC - 6} fontSize={12} fontWeight="700">
        {unitPair[0]}
      </text>
      <text className="sd-unit-cyan" x={cx + r + 18} y={cyC + 10} fontSize={10}>
        {unitPair[1]}
      </text>
    </g>
  )
}

/**
 * ECAM APU：buildApuViewModel
 */
export default function ApuSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoApuViewModel()
  const { n, egt, bleed, bleedValveOpen, ecbFail, footer } = vm

  return (
    <div
      className={['apu-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="APU" />
      <svg viewBox="0 0 520 620" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="APU SD">
        <rect width="520" height="620" fill="#000000" />

        <text className="sd-label-w" x="260" y="28" textAnchor="middle" fontSize="15" fontWeight="700">
          APU
        </text>
        <line x1="200" y1="32" x2="320" y2="32" stroke="#ffffff" strokeWidth={1.2} />

        {ecbFail ? (
          <text className="sd-val-amber" x="260" y="52" textAnchor="middle" fontSize={10} fontWeight="700">
            ECB
          </text>
        ) : null}

        <text className="sd-label-w" x="120" y="78" textAnchor="middle" fontSize={10} fontWeight="700">
          APU GEN
        </text>

        <g transform="translate(320, 48)">
          <rect width="140" height="72" className="sd-arc" strokeWidth={1.1} fill="none" rx={2} />
          <text className="sd-label-w" x="70" y="64" textAnchor="middle" fontSize={9} fontWeight="700">
            BLEED
          </text>
          <circle cx="70" cy="28" r="11" className="sd-arc" strokeWidth={1.2} fill="none" />
          {bleedValveOpen ? (
            <line className="sd-line-green" x1="70" y1="20" x2="70" y2="36" strokeWidth={1.4} strokeLinecap="round" />
          ) : (
            <line className="sd-line-green" x1="62" y1="28" x2="78" y2="28" strokeWidth={1.4} strokeLinecap="round" />
          )}
          {bleed.mode === 'invalid' ? (
            <text x="70" y="54" textAnchor="middle" fontSize={11} fontWeight="700">
              <tspan className="sd-val-amber">XX</tspan>
              <tspan className="sd-unit-cyan"> PSI</tspan>
            </text>
          ) : (
            <text x="70" y="54" textAnchor="middle" fontSize={11} fontWeight="700">
              <tspan className={bleed.lineClass}>{bleed.psiText}</tspan>
              <tspan className="sd-unit-cyan"> PSI</tspan>
            </text>
          )}
        </g>

        <path className="sd-arc" d="M 40 118 L 480 118" strokeWidth={1} />
        <text className="sd-label-w" x="42" y="114" fontSize="10">
          ⯆
        </text>
        <text className="sd-label-w" x="478" y="114" textAnchor="end" fontSize="10">
          ⯆
        </text>

        <Gauge
          cx={260}
          cyC={168}
          r={58}
          needleDeg={n.needleDeg}
          labels={[
            [210, 228, '0'],
            [318, 228, '10'],
          ]}
          unitPair={['N', '%']}
          digital={{ text: n.text, className: n.className }}
        />

        <Gauge
          cx={260}
          cyC={338}
          r={58}
          needleDeg={egt.needleDeg}
          labels={[
            [208, 398, '3'],
            [252, 368, '7'],
            [318, 398, '10'],
          ]}
          unitPair={['EGT', '°C']}
          digital={{ text: egt.text, className: egt.className }}
        />

        <rect x="8" y="488" width="504" height="92" fill="none" stroke="#ffffff" strokeWidth={1.1} />
        <line x1="172" y1="488" x2="172" y2="580" stroke="#ffffff" strokeWidth={1} />
        <line x1="348" y1="488" x2="348" y2="580" stroke="#ffffff" strokeWidth={1} />

        <text className="sd-label-w" x="16" y="518" fontSize="10">
          TAT
        </text>
        <text className="sd-val-green" x="48" y="518" fontSize="12" fontWeight="700">
          {footer.tatText}
        </text>
        <text className="sd-unit-cyan" x="62" y="518" fontSize="9">
          °C
        </text>
        <text className="sd-label-w" x="16" y="538" fontSize="10">
          SAT
        </text>
        <text className="sd-val-green" x="48" y="538" fontSize="12" fontWeight="700">
          {footer.satText}
        </text>
        <text className="sd-unit-cyan" x="62" y="538" fontSize="9">
          °C
        </text>
        <text className="sd-val-green" x={260} y="542" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>
        <text className="sd-label-w" x="364" y="536" fontSize="10">
          GW
        </text>
        {footer.gw.mode === 'invalid' ? (
          <text className="sd-invalid" x="396" y="536" fontSize="14" fontWeight="700">
            --
          </text>
        ) : (
          <text className="sd-val-green" x="396" y="536" fontSize="14" fontWeight="700">
            {footer.gw.text}
          </text>
        )}
        <text className="sd-unit-cyan" x="438" y="536" fontSize="9">
          KG
        </text>
      </svg>
    </div>
  )
}
