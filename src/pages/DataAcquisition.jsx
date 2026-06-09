import { useState, useMemo } from 'react'
import {
  getInitialAcquisitionData,
  getDecodedFlightsForRecord,
  getProcessLogForRecord,
} from '../data/mockDataAcquisition'
import './DataAcquisition.css'

let nextId = 100
const TAIL_NOS = ['B-8685', 'B-8686', 'B-8948']

export default function DataAcquisition() {
  const [records, setRecords] = useState(getInitialAcquisitionData)
  const [filters, setFilters] = useState({
    fileName: '',
    uploadTimeStart: '',
    uploadTimeEnd: '',
  })
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [detailRecord, setDetailRecord] = useState(null)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [uploadMode, setUploadMode] = useState('single') // single | batch

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (filters.fileName && !r.fileName.includes(filters.fileName)) return false
      if (filters.uploadTimeStart && r.uploadTimePek < filters.uploadTimeStart) return false
      if (filters.uploadTimeEnd && r.uploadTimePek > filters.uploadTimeEnd + ' 23:59:59') return false
      return true
    })
  }, [records, filters])

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredRecords.length) setSelectedIds(new Set())
    else setSelectedIds(new Set(filteredRecords.map((r) => r.id)))
  }

  const handleSearch = () => {
    // 筛选由 filteredRecords 自动完成
  }

  const handleDelete = () => {
    if (selectedIds.size === 0) return
    if (!window.confirm(`确定删除选中的 ${selectedIds.size} 条记录吗？`)) return
    setRecords((prev) => prev.filter((r) => !selectedIds.has(r.id)))
    setSelectedIds(new Set())
    setDetailRecord(null)
  }

  const handleDeleteSingle = (id, e) => {
    e?.stopPropagation?.()
    if (!window.confirm('确定删除该条接入记录吗？')) return
    setRecords((prev) => prev.filter((r) => r.id !== id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    if (detailRecord?.id === id) setDetailRecord(null)
  }

  const handleReDecode = () => {
    // 模拟重新译码
    console.log('重新译码', selectedIds.size ? Array.from(selectedIds) : detailRecord?.id)
  }

  const handleUpload = () => {
    setUploadMode('single')
    setUploadModalOpen(true)
  }

  const handleBatchUpload = () => {
    setUploadMode('batch')
    setUploadModalOpen(true)
  }

  const handleUploadSubmit = (formData) => {
    const baseDate = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    if (uploadMode === 'batch' && formData.count > 1) {
      const batch = Array.from({ length: formData.count }, (_, i) => ({
        id: nextId++,
        model: formData.model || 'A320',
        regNo: TAIL_NOS[i % TAIL_NOS.length],
        airline: formData.airline || '四川航空',
        uploadTimePek: new Date().toISOString().slice(0, 19).replace('T', ' '),
        fileName: `QAR~${TAIL_NOS[i % TAIL_NOS.length]}_${baseDate}${String(120000 + i).padStart(6, '0')}.zip`,
        size: `${(0.5 + Math.random()).toFixed(2)}M`,
        type: 'DMC',
        segments: 1,
        uploader: formData.uploader || 'online',
        progressSteps: 4,
        status: '正常',
        flightNo: formData.flightNo || '3U8718',
        flightDate: new Date().toISOString().slice(0, 10),
        route: formData.route || 'ZGDW-ZUUU',
        flightType: '正班',
      }))
      setRecords((prev) => [...batch, ...prev])
    } else {
      const newRecord = {
        id: nextId++,
        model: formData.model || 'A320',
        regNo: formData.regNo || TAIL_NOS[0],
        airline: formData.airline || '四川航空',
        uploadTimePek: new Date().toISOString().slice(0, 19).replace('T', ' '),
        fileName:
          formData.fileName || `QAR~${formData.regNo || TAIL_NOS[0]}_${baseDate}120000.zip`,
        size: '1.00M',
        type: 'DMC',
        segments: 1,
        uploader: formData.uploader || 'online',
        progressSteps: 4,
        status: '正常',
        flightNo: formData.flightNo || '3U8718',
        flightDate: new Date().toISOString().slice(0, 10),
        route: formData.route || 'ZGDW-ZUUU',
        flightType: '正班',
      }
      setRecords((prev) => [newRecord, ...prev])
    }
    setUploadModalOpen(false)
  }

  const decodedFlights = detailRecord ? getDecodedFlightsForRecord(detailRecord) : []
  const processLog = getProcessLogForRecord()

  return (
    <div className="da-page">
      <div className="da-filters">
        <div className="da-filter-item">
          <label>文件名</label>
          <input
            type="text"
            placeholder="请输入"
            value={filters.fileName}
            onChange={(e) => setFilters({ ...filters, fileName: e.target.value })}
          />
        </div>
        <div className="da-filter-item">
          <label>上传时间</label>
          <div className="da-date-range">
            <input
              type="date"
              value={filters.uploadTimeStart}
              onChange={(e) => setFilters({ ...filters, uploadTimeStart: e.target.value })}
            />
            <span>至</span>
            <input
              type="date"
              value={filters.uploadTimeEnd}
              onChange={(e) => setFilters({ ...filters, uploadTimeEnd: e.target.value })}
            />
          </div>
        </div>
        <button type="button" className="da-btn da-btn-primary" onClick={handleSearch}>
          查询
        </button>
        <button type="button" className="da-btn da-btn-upload" onClick={handleUpload}>
          上传
        </button>
        <button type="button" className="da-btn da-btn-upload" onClick={handleBatchUpload}>
          批量上传
        </button>
        <button type="button" className="da-btn da-btn-redecode" onClick={handleReDecode}>
          重新译码
        </button>
        <button type="button" className="da-btn da-btn-danger" onClick={handleDelete}>
          删除
        </button>
      </div>

      <div className="da-table-wrap">
        <table className="da-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={filteredRecords.length > 0 && selectedIds.size === filteredRecords.length}
                  onChange={toggleSelectAll}
                />
              </th>
              <th>序号</th>
              <th>注册号</th>
              <th>上传时间-PEK</th>
              <th>文件名</th>
              <th>大小</th>
              <th>类型</th>
              <th>航段数</th>
              <th>上传人</th>
              <th>处理进度</th>
              <th>航班号</th>
              <th>航班日期</th>
              <th>起落机场</th>
              <th>航班类型</th>
              <th>详情</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.map((r, idx) => (
              <tr key={r.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(r.id)}
                    onChange={() => toggleSelect(r.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </td>
                <td>{idx + 1}</td>
                <td>{r.regNo}</td>
                <td>{r.uploadTimePek}</td>
                <td className="da-cell-filename">{r.fileName}</td>
                <td>{r.size}</td>
                <td>DMC</td>
                <td>{r.segments}</td>
                <td>{r.uploader}</td>
                <td>
                  <span className="da-progress-dot done">✓</span>
                </td>
                <td>{r.flightNo}</td>
                <td>{r.flightDate}</td>
                <td>{r.route}</td>
                <td>{r.flightType}</td>
                <td>
                  <button
                    type="button"
                    className="da-detail-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      setDetailRecord(r)
                    }}
                    title="查看详情"
                  >
                    📄
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detailRecord && (
        <DetailModal
          record={detailRecord}
          decodedFlights={decodedFlights}
          processLog={processLog}
          onClose={() => setDetailRecord(null)}
          onReDecode={handleReDecode}
          onDelete={() => handleDeleteSingle(detailRecord.id)}
        />
      )}

      {uploadModalOpen && (
        <UploadModal
          mode={uploadMode}
          onClose={() => setUploadModalOpen(false)}
          onSubmit={handleUploadSubmit}
        />
      )}
    </div>
  )
}

function DetailModal({ record, decodedFlights, processLog, onClose, onReDecode, onDelete }) {
  const [activeTab, setActiveTab] = useState('flights')

  return (
    <div className="da-modal-overlay" onClick={onClose}>
      <div className="da-modal da-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="da-modal-header">
          <h3>详情</h3>
          <button type="button" className="da-modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="da-detail-actions">
          <span className="da-detail-id">上传: #{record.id}</span>
          <button type="button" className="da-btn da-btn-primary" onClick={onReDecode}>
            重新译码
          </button>
          {onDelete && (
            <button type="button" className="da-btn da-btn-danger" onClick={onDelete}>
              删除
            </button>
          )}
        </div>
        <div className="da-detail-summary">
          <div className="da-summary-col">
            <div className="da-summary-row">
              <span>上传日期(PEK)</span>
              <span>{record.uploadTimePek}</span>
            </div>
            <div className="da-summary-row">
              <span>处理耗时</span>
              <span>00:00:03</span>
            </div>
            <div className="da-summary-row">
              <span>文件类型</span>
              <span>{record.type}</span>
            </div>
          </div>
          <div className="da-summary-col">
            <div className="da-summary-row">
              <span>航段数</span>
              <span>{record.segments}</span>
            </div>
            <div className="da-summary-row">
              <span>状态</span>
              <span className="da-status-tag">{record.status}</span>
            </div>
            <div className="da-summary-row">
              <span>上传人</span>
              <span>{record.uploader}</span>
            </div>
          </div>
          <div className="da-summary-col">
            <div className="da-summary-row">
              <span>起落数</span>
              <span>-</span>
            </div>
            <div className="da-summary-row">
              <span>上传文件</span>
              <span className="da-filename">{record.fileName}</span>
            </div>
            <div className="da-summary-row">
              <span>所属航司</span>
              <span>{record.airline}</span>
            </div>
          </div>
        </div>
        <div className="da-detail-tabs">
          <button
            type="button"
            className={`da-tab ${activeTab === 'flights' ? 'active' : ''}`}
            onClick={() => setActiveTab('flights')}
          >
            译码航班
          </button>
          <button
            type="button"
            className={`da-tab ${activeTab === 'log' ? 'active' : ''}`}
            onClick={() => setActiveTab('log')}
          >
            处理日志
          </button>
        </div>
        {activeTab === 'flights' ? (
          <div className="da-detail-table-wrap">
            <table className="da-table">
              <thead>
                <tr>
                  <th>序号</th>
                  <th>处理时间PEK</th>
                  <th>航班日期UTC</th>
                  <th>注册号</th>
                  <th>时长</th>
                  <th>起-落</th>
                  <th>文件名</th>
                  <th>匹配航班</th>
                  <th>航班类型</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {decodedFlights.map((f, i) => (
                  <tr key={f.id}>
                    <td>{i + 1}</td>
                    <td>{f.processTimePek}</td>
                    <td>{f.flightDateUtc}</td>
                    <td>{f.regNo}</td>
                    <td>{f.duration}</td>
                    <td>{f.route}</td>
                    <td className="da-cell-filename">{f.fileName}</td>
                    <td>{f.matchedFlight}</td>
                    <td>{f.flightType}</td>
                    <td>
                      <button type="button" className="da-detail-btn" title="查看">🔍</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="da-log-list">
            {processLog.map((log, i) => (
              <div key={i} className="da-log-item">
                <span className="da-log-time">{log.time}</span>
                <span className="da-log-level">{log.level}</span>
                <span className="da-log-msg">{log.msg}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function UploadModal({ mode, onClose, onSubmit }) {
  const [form, setForm] = useState({
    model: 'A320',
    regNo: TAIL_NOS[0],
    airline: '四川航空',
    fileName: '',
    count: 3,
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <div className="da-modal-overlay" onClick={onClose}>
      <div className="da-modal da-upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="da-modal-header">
          <h3>{mode === 'batch' ? '批量上传' : '手动上传'}</h3>
          <button type="button" className="da-modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit} className="da-upload-form">
          <div className="da-form-row">
            <label>机型</label>
            <select
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
            >
              <option value="A319">A319</option>
              <option value="A320">A320</option>
              <option value="A321">A321</option>
            </select>
          </div>
          <div className="da-form-row">
            <label>注册号</label>
            <input
              type="text"
              value={form.regNo}
              onChange={(e) => setForm({ ...form, regNo: e.target.value })}
              placeholder="B-XXXX"
            />
          </div>
          <div className="da-form-row">
            <label>航空公司</label>
            <input
              type="text"
              value={form.airline}
              onChange={(e) => setForm({ ...form, airline: e.target.value })}
            />
          </div>
          {mode === 'batch' && (
            <div className="da-form-row">
              <label>上传数量</label>
              <input
                type="number"
                min={2}
                max={20}
                value={form.count}
                onChange={(e) => setForm({ ...form, count: parseInt(e.target.value, 10) || 2 })}
              />
            </div>
          )}
          <div className="da-form-actions">
            <button type="button" className="da-btn" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="da-btn da-btn-primary">
              确认上传
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
