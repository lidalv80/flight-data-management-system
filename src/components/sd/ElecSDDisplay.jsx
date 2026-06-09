import './ElecSDDisplay.css'
import { createDemoElecViewModel } from '../../sd/elec/presenter/elecPresenter.js'
import SdReferenceBar from './SdReferenceBar.jsx'

function BnrLine({ x, y, label, unit, vm }) {
  return (
    <text x={x} y={y} fontSize={10}>
      {label ? <tspan className="sd-label-w">{label} </tspan> : null}
      <tspan className={vm.className}>{vm.text}</tspan>
      {unit ? <tspan className="sd-unit-cyan"> {unit}</tspan> : null}
    </text>
  )
}

function BatBox({ x, y, title, bat }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width="72" height="52" className="sd-arc" strokeWidth={1} fill="none" />
      <text className="sd-label-w" x="36" y="18" textAnchor="middle" fontSize={9} fontWeight="700">
        {title}
      </text>
      {bat.mode === 'off' ? (
        <text className={bat.subClass} x="36" y="40" textAnchor="middle" fontSize={11} fontWeight="700">
          {bat.sub}
        </text>
      ) : (
        <text className={bat.className} x="36" y="40" textAnchor="middle" fontSize={11} fontWeight="700">
          {bat.text}
        </text>
      )}
    </g>
  )
}

/**
 * ECAM ELEC：buildElecViewModel
 */
export default function ElecSDDisplay({ className = '', viewModel: vmProp }) {
  const vm = vmProp ?? createDemoElecViewModel()
  const { busTieXX, bat1, bat2, tr1, tr2, gen1, gen2, idg1Temp, idg2Temp, flow, buses, footer } = vm

  return (
    <div
      className={['elec-sd w-full max-w-xl overflow-hidden rounded-sm border border-neutral-900', className]
        .filter(Boolean)
        .join(' ')}
    >
      <SdReferenceBar pageId="ELEC" />
      <svg viewBox="0 0 520 640" className="block h-auto w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ELEC SD">
        <rect width="520" height="640" fill="#000000" />

        <text className="sd-label-w" x="16" y="26" fontSize="15" fontWeight="700">
          ELEC
        </text>
        <line x1="12" y1="30" x2="88" y2="30" stroke="#ffffff" strokeWidth={1.2} />

        <BatBox x={28} y={42} title="BAT 1" bat={bat1} />
        <BatBox x={420} y={42} title="BAT 2" bat={bat2} />

        <rect x="210" y="48" width="100" height="22" className="sd-busbar" rx={1} />
        {busTieXX ? (
          <text className="sd-val-amber" x="260" y="64" textAnchor="middle" fontSize={12} fontWeight="700">
            XX
          </text>
        ) : (
          <line className="sd-line-green" x1="210" y1="59" x2="310" y2="59" strokeWidth={1.4} />
        )}

        <rect x="48" y="108" width="88" height="20" className="sd-busbar" rx={1} />
        <text className="sd-val-green" x="92" y="122" textAnchor="middle" fontSize={9} fontWeight="700">
          DC 1
        </text>
        <rect x="384" y="108" width="88" height="20" className="sd-busbar" rx={1} />
        <text className="sd-val-green" x="428" y="122" textAnchor="middle" fontSize={9} fontWeight="700">
          DC 2
        </text>
        <rect x="216" y="108" width="88" height="20" className="sd-busbar" rx={1} />
        <text className="sd-val-green" x="260" y="122" textAnchor="middle" fontSize={9} fontWeight="700">
          DC ESS
        </text>

        <text className="sd-label-w" x="260" y="148" textAnchor="middle" fontSize={9}>
          ▼ TR ESS
        </text>

        {flow.dc1ToTr1 ? <line className="sd-line-green" x1="92" y1="128" x2="92" y2="168" strokeWidth={1.4} /> : null}
        {flow.dc2ToTr2 ? (
          <line className="sd-line-green" x1="428" y1="128" x2="428" y2="168" strokeWidth={1.4} />
        ) : null}
        {flow.dc1ToDcEss ? (
          <line className="sd-line-green" x1="92" y1="128" x2="260" y2="140" strokeWidth={1.2} opacity="0.7" />
        ) : null}

        <g transform="translate(36,172)">
          <rect width="100" height="48" className="sd-arc" fill="none" strokeWidth={1} />
          <text className="sd-label-w" x="50" y="16" textAnchor="middle" fontSize={9}>
            TR 1
          </text>
          <BnrLine x="8" y="32" label="" unit="V" vm={tr1.v} />
          <text x="8" y="44" fontSize={10}>
            <tspan className={tr1.a.className}>{tr1.a.text}</tspan>
            <tspan className="sd-unit-cyan"> A</tspan>
          </text>
        </g>
        <g transform="translate(384,172)">
          <rect width="100" height="48" className="sd-arc" fill="none" strokeWidth={1} />
          <text className="sd-label-w" x="50" y="16" textAnchor="middle" fontSize={9}>
            TR 2
          </text>
          <BnrLine x="8" y="32" label="" unit="V" vm={tr2.v} />
          <text x="8" y="44" fontSize={10}>
            <tspan className={tr2.a.className}>{tr2.a.text}</tspan>
            <tspan className="sd-unit-cyan"> A</tspan>
          </text>
        </g>

        <rect x="48" y="242" width="88" height="20" className="sd-busbar" rx={1} />
        <text
          className={buses.ac1 ? 'sd-val-green' : 'sd-label-w'}
          x="92"
          y="256"
          textAnchor="middle"
          fontSize={9}
          fontWeight="700"
        >
          AC 1
        </text>
        <rect x="384" y="242" width="88" height="20" className="sd-busbar" rx={1} />
        <text
          className={buses.ac2 ? 'sd-val-green' : 'sd-label-w'}
          x="428"
          y="256"
          textAnchor="middle"
          fontSize={9}
          fontWeight="700"
        >
          AC 2
        </text>
        <rect x="216" y="242" width="88" height="20" className="sd-busbar" rx={1} />
        <text
          className={buses.acEss ? 'sd-val-green' : 'sd-label-w'}
          x="260"
          y="256"
          textAnchor="middle"
          fontSize={9}
          fontWeight="700"
        >
          AC ESS
        </text>

        {flow.gen1ToAc1 ? <line className="sd-line-green" x1="92" y1="330" x2="92" y2="262" strokeWidth={1.4} /> : null}
        {flow.gen2ToAc2 ? (
          <line className="sd-line-green" x1="428" y1="330" x2="428" y2="262" strokeWidth={1.4} />
        ) : null}
        {flow.ac1toAcEss ? (
          <line className="sd-line-green" x1="92" y1="252" x2="260" y2="252" strokeWidth={1.2} />
        ) : null}

        <polygon className="sd-line-green" fill="#00ff00" points="92,268 98,278 86,278" />
        <polygon className="sd-line-green" fill="#00ff00" points="428,268 434,278 422,278" />

        <text className="sd-label-w" x="260" y="288" textAnchor="middle" fontSize={9} fontWeight="700">
          APU GEN
        </text>
        <text className="sd-label-w" x="400" y="288" textAnchor="middle" fontSize={8}>
          EMER GEN ←
        </text>

        <g transform="translate(14,318)">
          <rect width="156" height="92" className="sd-arc" fill="none" strokeWidth={1.1} />
          <text className="sd-label-w" x="78" y="16" textAnchor="middle" fontSize={10} fontWeight="700">
            GEN 1
          </text>
          <BnrLine x="10" y="36" label="" unit="%" vm={gen1.load} />
          <BnrLine x="10" y="52" label="" unit="V" vm={gen1.v} />
          <BnrLine x="10" y="68" label="" unit="HZ" vm={gen1.hz} />
        </g>
        <g transform="translate(350,318)">
          <rect width="156" height="92" className="sd-arc" fill="none" strokeWidth={1.1} />
          <text className="sd-label-w" x="78" y="16" textAnchor="middle" fontSize={10} fontWeight="700">
            GEN 2
          </text>
          <BnrLine x="10" y="36" label="" unit="%" vm={gen2.load} />
          <BnrLine x="10" y="52" label="" unit="V" vm={gen2.v} />
          <BnrLine x="10" y="68" label="" unit="HZ" vm={gen2.hz} />
        </g>

        <text x="48" y="438" fontSize={10}>
          <tspan className="sd-label-w">IDG 1 </tspan>
          <tspan className={idg1Temp.className}>{idg1Temp.text}</tspan>
          <tspan className="sd-unit-cyan"> °C</tspan>
        </text>
        <text x="472" y="438" textAnchor="end" fontSize={10}>
          <tspan className={idg2Temp.className}>{idg2Temp.text}</tspan>
          <tspan className="sd-unit-cyan"> °C</tspan>
          <tspan className="sd-label-w"> IDG 2</tspan>
        </text>

        <rect x="8" y="468" width="504" height="92" fill="none" stroke="#ffffff" strokeWidth={1.1} />
        <line x1="172" y1="468" x2="172" y2="560" stroke="#ffffff" strokeWidth={1} />
        <line x1="348" y1="468" x2="348" y2="560" stroke="#ffffff" strokeWidth={1} />

        <text className="sd-label-w" x="16" y="498" fontSize="10">
          TAT
        </text>
        <text className="sd-val-green" x="48" y="498" fontSize="12" fontWeight="700">
          {footer.tatText}
        </text>
        <text className="sd-unit-cyan" x="62" y="498" fontSize="9">
          °C
        </text>
        <text className="sd-label-w" x="16" y="518" fontSize="10">
          SAT
        </text>
        <text className="sd-val-green" x="48" y="518" fontSize="12" fontWeight="700">
          {footer.satText}
        </text>
        <text className="sd-unit-cyan" x="62" y="518" fontSize="9">
          °C
        </text>
        <text className="sd-val-green" x={260} y="522" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="0.06em">
          {footer.utcText}
        </text>
        <text className="sd-label-w" x="364" y="516" fontSize="10">
          GW
        </text>
        {footer.gw.mode === 'invalid' ? (
          <text className="sd-invalid" x="396" y="516" fontSize="14" fontWeight="700">
            --
          </text>
        ) : (
          <text className="sd-val-green" x="396" y="516" fontSize="14" fontWeight="700">
            {footer.gw.text}
          </text>
        )}
        <text className="sd-unit-cyan" x="438" y="516" fontSize="9">
          KG
        </text>
      </svg>
    </div>
  )
}
