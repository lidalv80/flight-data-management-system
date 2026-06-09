import './FctlSDDisplay.css'
import { createDemoFctlViewModel } from '../../sd/fctl/presenter/fctlPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

function Comp({ x, y, label, fault }) {
  const cls = fault ? 'sd-val-amber' : 'sd-val-green'
  return (
    <text x={x} y={y} className={cls} fontSize="8" fontWeight="700">
      {label} {fault ? 'FLT' : 'OK'}
    </text>
  )
}

function AvailPair({ x, y, bOk, gOk, bFault, gFault }) {
  const bCls = !bFault && bOk ? 'fc-avail-ok' : 'fc-avail-bad'
  const gCls = !gFault && gOk ? 'fc-avail-ok' : 'fc-avail-bad'
  return (
    <g>
      <text x={x} y={y} className={bCls}>
        B
      </text>
      <text x={x + 12} y={y} className={gCls}>
        G
      </text>
    </g>
  )
}

function SpoilerCol({ cx, ratios }) {
  const w = 10
  const gap = 4
  const hMax = 36
  return (
    <g>
      {ratios.map((ratio, i) => {
        const hh = Math.max(2, ratio * hMax)
        const x = cx + i * (w + gap)
        const y = 248 - hh
        const cls = ratio > 0.02 ? 'fc-spoiler-bar' : 'fc-spoiler-bar fc-spoiler-bar--dim'
        return <rect key={i} x={x} y={y} width={w} height={hh} className={cls} rx={1} />
      })}
    </g>
  )
}

/**
 * ECAM F/CTL：由 `buildFctlViewModel` 驱动。
 */
export default function FctlSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoFctlViewModel()
  const { computers, aileron, elevator, rudder, spoilers, spoilerOut, footer } = vm
  const c = computers

  return (
    <div
      className={['fctl-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="F_CTL" />
      <svg viewBox="0 0 520 640" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="F CTL SD">
        <rect width="520" height="640" fill="#000000" />

        <text className="sd-label-w" x="16" y="28" fontSize="15" fontWeight="700">
          F/CTL
        </text>
        <line x1="12" y1="32" x2="88" y2="32" stroke="#ffffff" strokeWidth="1.2" />

        <Comp x={16} y={54} label="ELAC1" fault={c.elac1.fault} />
        <Comp x={90} y={54} label="ELAC2" fault={c.elac2.fault} />
        <Comp x={168} y={54} label="SEC1" fault={c.sec1.fault} />
        <Comp x={242} y={54} label="SEC2" fault={c.sec2.fault} />
        <Comp x={316} y={54} label="SEC3" fault={c.sec3.fault} />

        {spoilerOut.left1 ? (
          <text className="sd-val-green" x="400" y="52" fontSize="8" fontWeight="700">
            L1 OUT
          </text>
        ) : null}
        {spoilerOut.right1 ? (
          <text className="sd-val-green" x="400" y="64" fontSize="8" fontWeight="700">
            R1 OUT
          </text>
        ) : null}

        <path
          className="sd-arc"
          d="M 80 200 L 440 200 Q 480 230 440 260 L 80 260 Q 40 230 80 200 Z"
          strokeWidth={1.1}
          fill="none"
        />
        <line className="sd-line-green" x1="260" y1="200" x2="260" y2="260" strokeWidth={1} />

        <SpoilerCol cx={118} ratios={spoilers.visualL} />
        <SpoilerCol cx={298} ratios={spoilers.visualR} />

        <text className="sd-label-w" x="260" y="290" textAnchor="middle" fontSize="8" fontWeight="700">
          SPOILERS (1–5 L / R)
        </text>

        <text className="sd-label-w" x={72} y={320} fontSize="9" fontWeight="700">
          AIL °
        </text>
        <text className={aileron.lhDeg.className} x={112} y={320} fontSize="13" fontWeight="700">
          L {aileron.lhDeg.text}
        </text>
        <text className={aileron.rhDeg.className} x={212} y={320} fontSize="13" fontWeight="700">
          R {aileron.rhDeg.text}
        </text>
        <AvailPair
          x={340}
          y={318}
          bOk={aileron.lhBlueAvail}
          gOk={aileron.lhGreenAvail}
          bFault={aileron.lhBlueFault}
          gFault={aileron.lhGreenFault}
        />
        <text className="sd-unit-cyan" x={328} y={310} fontSize="7">
          LH
        </text>
        <AvailPair
          x={400}
          y={318}
          bOk={aileron.rhBlueAvail}
          gOk={aileron.rhGreenAvail}
          bFault={aileron.rhBlueFault}
          gFault={aileron.rhGreenFault}
        />
        <text className="sd-unit-cyan" x={388} y={310} fontSize="7">
          RH
        </text>

        <text className="sd-label-w" x={72} y={352} fontSize="9" fontWeight="700">
          ELEV °
        </text>
        <text className={elevator.lhDeg.className} x={132} y={352} fontSize="13" fontWeight="700">
          L {elevator.lhDeg.text}
        </text>
        <text className={elevator.rhDeg.className} x={232} y={352} fontSize="13" fontWeight="700">
          R {elevator.rhDeg.text}
        </text>

        <text className="sd-label-w" x={72} y={384} fontSize="9" fontWeight="700">
          RUD °
        </text>
        <text className={rudder.posDeg.className} x={120} y={384} fontSize="13" fontWeight="700">
          {rudder.posDeg.text}
        </text>
        <text className="sd-label-w" x={200} y={384} fontSize="9" fontWeight="700">
          TRIM
        </text>
        <text className={rudder.trimDeg.className} x={248} y={384} fontSize="13" fontWeight="700">
          {rudder.trimDeg.text}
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
