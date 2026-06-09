import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockFlights } from '../data/mockFlights'
import './FlightDynamics.css'

const PAGE_SIZE = 10

const DEP_STATUS_OPTIONS = ['待起飞', '起飞', '正常', '延误', '备降', '返航', '取消']

function depStatusClass(status) {
  switch (status) {
    case '起飞':
      return 'departed'
    case '正常':
      return 'normal'
    case '待起飞':
      return 'pending'
    case '延误':
      return 'delayed'
    case '备降':
      return 'diverted'
    case '返航':
      return 'returned'
    case '取消':
      return 'cancelled'
    default:
      return 'neutral'
  }
}

/** 文本包含（忽略大小写）；needle 为空则不过滤 */
function fieldIncludes(haystack, needle) {
  const n = String(needle || '').trim()
  if (!n) return true
  return String(haystack ?? '')
    .toLowerCase()
    .includes(n.toLowerCase())
}

/** 生成分页页码序列，大页数时用省略号 */
function getVisiblePages(current, total) {
  if (total <= 0) return []
  if (total <= 9) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const set = new Set([1, total])
  for (let i = current - 2; i <= current + 2; i++) {
    if (i >= 1 && i <= total) set.add(i)
  }
  const sorted = [...set].sort((a, b) => a - b)
  const out = []
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push('ellipsis')
    out.push(sorted[i])
  }
  return out
}

function csvEscape(v) {
  const s = v == null ? '' : String(v)
  const needsQuote = /[",\n\r]/.test(s)
  const out = s.replace(/"/g, '""')
  return needsQuote ? `"${out}"` : out
}

function downloadTextFile(filename, content, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob([`\uFEFF${content}`], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function FlightDynamics() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState({
    date: '2026-03-19',
    flightNo: '',
    depAirport: '',
    arrAirport: '',
    altAirport: '',
    tailNo: '',
    model: '',
    depStatus: '',
    flightsWithData: true,
  })
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [allFlights] = useState(mockFlights)
  const [currentPage, setCurrentPage] = useState(1)

  const filteredFlights = useMemo(() => {
    const list = allFlights.filter((f) => {
      if (filters.depStatus && f.status !== filters.depStatus) return false
      if (filters.flightsWithData && !f.hasData) return false
      if (filters.date && String(f.date || '') !== filters.date) return false
      if (!fieldIncludes(f.flightNo, filters.flightNo)) return false
      if (!fieldIncludes(f.depStn, filters.depAirport)) return false
      if (!fieldIncludes(f.arrStn, filters.arrAirport)) return false
      if (!fieldIncludes(f.alternate, filters.altAirport)) return false
      if (filters.tailNo && f.tailNo !== filters.tailNo) return false
      if (filters.model && f.model !== filters.model) return false
      return true
    })
    // 取消勾选“有数据航班”后：按日期先后顺序展示
    if (!filters.flightsWithData) {
      const toTs = (f) => {
        const d = String(f.date || '')
        const t = String(f.schedDep || '').includes(':') ? f.schedDep : '00:00'
        const ts = Date.parse(`${d}T${t}:00`)
        return Number.isFinite(ts) ? ts : Number.POSITIVE_INFINITY
      }
      list.sort((a, b) => toTs(a) - toTs(b))
    }
    return list
  }, [
    allFlights,
    filters.depStatus,
    filters.flightsWithData,
    filters.date,
    filters.flightNo,
    filters.depAirport,
    filters.arrAirport,
    filters.altAirport,
    filters.tailNo,
    filters.model,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredFlights.length / PAGE_SIZE))

  useEffect(() => {
    setCurrentPage((p) => Math.min(p, totalPages))
  }, [totalPages])

  const paginatedFlights = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredFlights.slice(start, start + PAGE_SIZE)
  }, [filteredFlights, currentPage])

  const visiblePages = useMemo(
    () => getVisiblePages(currentPage, totalPages),
    [currentPage, totalPages]
  )

  const goFirst = () => setCurrentPage(1)
  const goPrev = () => setCurrentPage((p) => Math.max(1, p - 1))
  const goNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1))
  const goLast = () => setCurrentPage(totalPages)
  const goPage = (page) => {
    const n = Number(page)
    if (!Number.isFinite(n)) return
    setCurrentPage(Math.min(totalPages, Math.max(1, Math.floor(n))))
  }

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    const pageIds = paginatedFlights.map((f) => f.id)
    const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allOnPageSelected) {
        pageIds.forEach((id) => next.delete(id))
      } else {
        pageIds.forEach((id) => next.add(id))
      }
      return next
    })
  }

  const allCurrentPageSelected =
    paginatedFlights.length > 0 &&
    paginatedFlights.every((f) => selectedIds.has(f.id))

  const handleSearch = () => {
    setCurrentPage(1)
  }

  const handleExport = () => {
    if (!selectedIds.size) {
      alert('请先勾选要导出的航班')
      return
    }

    const selectedList = filteredFlights.filter((f) => selectedIds.has(f.id))

    if (selectedList.length === 0) {
      alert('暂无可导出的航班')
      return
    }

    if (!window.confirm(`确认将已选 ${selectedList.length} 条航班导出为 CSV 吗？（敏感操作）`)) return

    const headers = [
      '状态', '性质', '日期', '航班号', '机号', '机型',
      '起飞站', '到达站', '备降', '计飞', '关舱', '开舱', '撤轮档',
      '实飞', '计达', '预达', '实达', '入港机位', '有数据',
    ]

    const rows = selectedList.map((f) => ([
      f.status,
      f.nature,
      f.date,
      f.flightNo,
      f.tailNo,
      f.model,
      f.depStn,
      f.arrStn,
      f.alternate,
      f.schedDep,
      f.doorsClosed,
      f.doorsOpen,
      f.chocksOff,
      f.actualDep,
      f.schedArr,
      f.estArr,
      f.actualArr,
      f.gate,
      f.hasData ? '是' : '否',
    ].map(csvEscape).join(',')))

    const csv = [headers.map(csvEscape).join(','), ...rows].join('\n')
    const dateStr = String(filters.date || '').trim() || '全部日期'
    const scopeStr = `已选${selectedList.length}条`
    const filename = `航班导出_${dateStr}_${scopeStr}.csv`
    downloadTextFile(filename, csv)
  }

  const handleViewChart = (flight) => {
    navigate('/data-visualization', { state: { flight } })
  }

  return (
    <div className="flight-dynamics">
      <div className="fd-filters">
        <div className="fd-filter-row fd-filter-row--nowrap">
          <div className="fd-filter-scroll">
            <div className="fd-filter-item">
              <label>航班日期</label>
              <input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              />
            </div>
            <div className="fd-filter-item">
              <label>航班号</label>
              <input
                type="text"
                placeholder="请输入"
                value={filters.flightNo}
                onChange={(e) => setFilters({ ...filters, flightNo: e.target.value })}
              />
            </div>
            <div className="fd-filter-item">
              <label>起飞机场</label>
              <input
                type="text"
                placeholder="请输入"
                value={filters.depAirport}
                onChange={(e) => setFilters({ ...filters, depAirport: e.target.value })}
              />
            </div>
            <div className="fd-filter-item">
              <label>降落机场</label>
              <input
                type="text"
                placeholder="请输入"
                value={filters.arrAirport}
                onChange={(e) => setFilters({ ...filters, arrAirport: e.target.value })}
              />
            </div>
            <div className="fd-filter-item">
              <label>备降机场</label>
              <input
                type="text"
                placeholder="请输入"
                value={filters.altAirport}
                onChange={(e) => setFilters({ ...filters, altAirport: e.target.value })}
              />
            </div>
            <div className="fd-filter-item">
              <label>机号</label>
              <select
                value={filters.tailNo}
                onChange={(e) => setFilters({ ...filters, tailNo: e.target.value })}
              >
                <option value="">请选择</option>
                {[...new Set(allFlights.map((f) => f.tailNo))].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="fd-filter-item">
              <label>机型</label>
              <select
                value={filters.model}
                onChange={(e) => setFilters({ ...filters, model: e.target.value })}
              >
                <option value="">请选择</option>
                {['A319', 'A320', 'A321'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="fd-filter-item">
              <label>起飞状态</label>
              <select
                value={filters.depStatus}
                onChange={(e) => setFilters({ ...filters, depStatus: e.target.value })}
              >
                <option value="">请选择</option>
                {DEP_STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="fd-filter-actions">
              <button type="button" className="fd-btn fd-btn-primary" onClick={handleSearch}>
                查询
              </button>
              <button
                type="button"
                className="fd-btn fd-btn-outline"
                onClick={handleExport}
                disabled={!selectedIds.size}
                aria-disabled={!selectedIds.size}
                title={!selectedIds.size ? '请先勾选航班后再导出' : '导出已勾选航班'}
              >
                导出航班
              </button>
              <label className="fd-checkbox">
                <input
                  type="checkbox"
                  checked={filters.flightsWithData}
                  onChange={(e) => setFilters({ ...filters, flightsWithData: e.target.checked })}
                />
                有数据航班
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="fd-table-wrap">
        <table className="fd-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={allCurrentPageSelected}
                  onChange={toggleSelectAll}
                />
              </th>
              <th>状态</th>
              <th>性质</th>
              <th>日期</th>
              <th>航班号</th>
              <th>机号</th>
              <th>机型</th>
              <th>起飞站</th>
              <th>到达站</th>
              <th>备降</th>
              <th>计飞</th>
              <th>关舱</th>
              <th>开舱</th>
              <th>撤轮档</th>
              <th>实飞</th>
              <th>计达</th>
              <th>预达</th>
              <th>实达</th>
              <th>入港机位</th>
              <th>详情</th>
            </tr>
          </thead>
          <tbody>
            {paginatedFlights.length === 0 ? (
              <tr>
                <td colSpan={20} className="fd-table-empty">
                  暂无符合条件的航班
                </td>
              </tr>
            ) : null}
            {paginatedFlights.map((f) => (
              <tr key={f.id} className={selectedIds.has(f.id) ? 'selected' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(f.id)}
                    onChange={() => toggleSelect(f.id)}
                  />
                </td>
                <td>
                  <span className={`fd-status fd-status-${depStatusClass(f.status)}`}>
                    {f.status}
                  </span>
                </td>
                <td>{f.nature}</td>
                <td>{f.date}</td>
                <td>{f.flightNo}</td>
                <td>{f.tailNo}</td>
                <td>{f.model}</td>
                <td>{f.depStn}</td>
                <td>{f.arrStn}</td>
                <td>{f.alternate}</td>
                <td>{f.schedDep}</td>
                <td>{f.doorsClosed}</td>
                <td>{f.doorsOpen}</td>
                <td>{f.chocksOff}</td>
                <td>{f.actualDep}</td>
                <td>{f.schedArr}</td>
                <td>{f.estArr}</td>
                <td>{f.actualArr}</td>
                <td>{f.gate}</td>
                <td>
                  {f.hasData ? (
                    <button
                      type="button"
                      className="fd-detail-chart-btn"
                      onClick={() => handleViewChart(f)}
                      title="查看数据可视化"
                    >
                      📈
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="fd-pagination" role="navigation" aria-label="列表分页">
        <span className="fd-pagination-info">
          共 {filteredFlights.length} 条，每页 {PAGE_SIZE} 条，第 {currentPage} / {totalPages} 页
        </span>
        <div className="fd-pagination-btns">
          <button
            type="button"
            className="fd-page-btn"
            onClick={goFirst}
            disabled={currentPage <= 1}
            title="第一页"
          >
            第一页
          </button>
          <button
            type="button"
            className="fd-page-btn"
            onClick={goPrev}
            disabled={currentPage <= 1}
            title="上一页"
          >
            上一页
          </button>
          {visiblePages.map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`e-${idx}`} className="fd-page-ellipsis">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`fd-page-num${item === currentPage ? ' is-active' : ''}`}
                onClick={() => goPage(item)}
                aria-current={item === currentPage ? 'page' : undefined}
              >
                {item}
              </button>
            )
          )}
          <button
            type="button"
            className="fd-page-btn"
            onClick={goNext}
            disabled={currentPage >= totalPages}
            title="下一页"
          >
            下一页
          </button>
          <button
            type="button"
            className="fd-page-btn"
            onClick={goLast}
            disabled={currentPage >= totalPages}
            title="最后一页"
          >
            最后一页
          </button>
        </div>
      </div>
    </div>
  )
}
