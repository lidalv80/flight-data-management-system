import { useState, useEffect } from 'react'
import { decodingLibraryData, matchingRulesData, getInitialDmcParams } from '../data/mockDataParsing'
import './DataParsing.css'

function DmcParamModal({ item, source, onClose }) {
  const engineKey = source === 'library' ? item.id : 100 + item.id
  const title = `${item.engineType} - ${item.decodeVersion} 参数库维护`

  const [params, setParams] = useState([])
  const [paramFilters, setParamFilters] = useState({ paramEn: '', paramCn: '' })
  const [showForm, setShowForm] = useState(false)
  const [editingParam, setEditingParam] = useState(null)
  const [formData, setFormData] = useState({ paramEn: '', paramCn: '', dataType: 'FLOAT', unit: '-' })

  useEffect(() => {
    setParams(getInitialDmcParams(engineKey))
  }, [engineKey])

  const filteredParams = params.filter((p) => {
    if (paramFilters.paramEn && !p.paramEn.toLowerCase().includes(paramFilters.paramEn.toLowerCase())) return false
    if (paramFilters.paramCn && !p.paramCn.includes(paramFilters.paramCn)) return false
    return true
  })

  const handleQuery = () => {
    // 查询已通过 filteredParams 实时生效
  }

  const handleAdd = () => {
    setEditingParam(null)
    setFormData({ paramEn: '', paramCn: '', dataType: 'FLOAT', unit: '-' })
    setShowForm(true)
  }

  const handleEdit = (p) => {
    setEditingParam(p)
    setFormData({ paramEn: p.paramEn, paramCn: p.paramCn, dataType: p.dataType || 'FLOAT', unit: p.unit || '-' })
    setShowForm(true)
  }

  const handleDelete = (p) => {
    if (window.confirm(`确定删除参数「${p.paramCn}」？`)) {
      setParams((prev) => prev.filter((x) => x.id !== p.id))
    }
  }

  const handleSaveForm = () => {
    if (!formData.paramEn.trim() || !formData.paramCn.trim()) {
      alert('请填写参数英文名和中文名')
      return
    }
    if (editingParam) {
      setParams((prev) =>
        prev.map((x) =>
          x.id === editingParam.id
            ? { ...x, paramEn: formData.paramEn.trim(), paramCn: formData.paramCn.trim(), dataType: formData.dataType, unit: formData.unit }
            : x
        )
      )
    } else {
      const newId = `${engineKey}-${Date.now()}`
      setParams((prev) => [
        ...prev,
        {
          id: newId,
          paramEn: formData.paramEn.trim(),
          paramCn: formData.paramCn.trim(),
          dataType: formData.dataType,
          unit: formData.unit,
        },
      ])
    }
    setShowForm(false)
    setEditingParam(null)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingParam(null)
  }

  return (
    <div className="dp-modal-overlay" onClick={onClose}>
      <div className="dp-modal dp-modal-param" onClick={(e) => e.stopPropagation()}>
        <div className="dp-modal-header">
          <h3>{title}</h3>
          <button type="button" className="dp-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="dp-modal-body">
          <div className="dp-param-filters">
            <div className="dp-filter-item">
              <label>参数英文名</label>
              <input
                type="text"
                placeholder="请输入"
                value={paramFilters.paramEn}
                onChange={(e) => setParamFilters({ ...paramFilters, paramEn: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>参数中文名</label>
              <input
                type="text"
                placeholder="请输入"
                value={paramFilters.paramCn}
                onChange={(e) => setParamFilters({ ...paramFilters, paramCn: e.target.value })}
              />
            </div>
            <button type="button" className="dp-query-btn" onClick={handleQuery}>
              查询
            </button>
            <button type="button" className="dp-add-btn" onClick={handleAdd}>
              新增参数
            </button>
          </div>

          <div className="dp-param-table-wrap">
            <table className="dp-param-table">
              <thead>
                <tr>
                  <th>序号</th>
                  <th>参数英文名</th>
                  <th>参数中文名</th>
                  <th>数据类型</th>
                  <th>单位</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredParams.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="dp-param-empty">
                      {params.length === 0 ? '暂无参数，请点击「新增参数」添加' : '无匹配结果'}
                    </td>
                  </tr>
                ) : (
                  filteredParams.map((p, idx) => (
                    <tr key={p.id}>
                      <td>{idx + 1}</td>
                      <td>{p.paramEn}</td>
                      <td>{p.paramCn}</td>
                      <td>{p.dataType}</td>
                      <td>{p.unit}</td>
                      <td>
                        <button type="button" className="dp-table-btn" onClick={() => handleEdit(p)}>
                          修改
                        </button>
                        <button type="button" className="dp-table-btn dp-table-btn-danger" onClick={() => handleDelete(p)}>
                          删除
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="dp-form-overlay" onClick={handleCloseForm}>
          <div className="dp-form-modal" onClick={(e) => e.stopPropagation()}>
            <h4>{editingParam ? '修改参数' : '新增参数'}</h4>
            <div className="dp-form-row">
              <label>参数英文名</label>
              <input
                value={formData.paramEn}
                onChange={(e) => setFormData({ ...formData, paramEn: e.target.value })}
                placeholder="请输入"
              />
            </div>
            <div className="dp-form-row">
              <label>参数中文名</label>
              <input
                value={formData.paramCn}
                onChange={(e) => setFormData({ ...formData, paramCn: e.target.value })}
                placeholder="请输入"
              />
            </div>
            <div className="dp-form-row">
              <label>数据类型</label>
              <select
                value={formData.dataType}
                onChange={(e) => setFormData({ ...formData, dataType: e.target.value })}
              >
                <option value="FLOAT">FLOAT</option>
                <option value="INT">INT</option>
                <option value="DISCRETE">DISCRETE</option>
                <option value="BCD">BCD</option>
              </select>
            </div>
            <div className="dp-form-row">
              <label>单位</label>
              <input
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="如 kg/h、deg、-"
              />
            </div>
            <div className="dp-form-actions">
              <button type="button" className="dp-btn-cancel" onClick={handleCloseForm}>
                取消
              </button>
              <button type="button" className="dp-btn-save" onClick={handleSaveForm}>
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DataParsing() {
  const [activeTab, setActiveTab] = useState('library') // library | rules
  const [expandedId, setExpandedId] = useState(null)
  const [configModalItem, setConfigModalItem] = useState(null)
  const [configModalSource, setConfigModalSource] = useState(null)
  const [libraryFilters, setLibraryFilters] = useState({
    decodeVersion: '',
    eventVersion: '',
    lastModifier: '',
    createTime: '',
  })
  const [rulesFilters, setRulesFilters] = useState({
    aircraftNo: '',
    packageRule: '',
    dataFile: '',
    decodeVersion: '',
    createTime: '',
  })

  const filteredLibrary = decodingLibraryData.filter((item) => {
    if (libraryFilters.decodeVersion && !item.decodeVersion.includes(libraryFilters.decodeVersion)) return false
    if (libraryFilters.eventVersion && !item.eventVersion.includes(libraryFilters.eventVersion)) return false
    if (libraryFilters.lastModifier && !item.lastModifier.includes(libraryFilters.lastModifier)) return false
    if (libraryFilters.createTime && !item.createTime.startsWith(libraryFilters.createTime)) return false
    return true
  })

  const filteredRules = matchingRulesData.filter((item) => {
    if (rulesFilters.aircraftNo && !item.aircraftNo.includes(rulesFilters.aircraftNo)) return false
    if (rulesFilters.packageRule && !item.packageRule.includes(rulesFilters.packageRule)) return false
    if (rulesFilters.dataFile && !item.dataFile.includes(rulesFilters.dataFile)) return false
    if (rulesFilters.decodeVersion && !item.decodeVersion.includes(rulesFilters.decodeVersion)) return false
    if (rulesFilters.createTime && !item.createTime.startsWith(rulesFilters.createTime)) return false
    return true
  })

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const openConfigModal = (item, source) => {
    setConfigModalItem(item)
    setConfigModalSource(source)
  }

  return (
    <div className="dp-page">
      <div className="dp-tabs">
        <button
          type="button"
          className={`dp-tab ${activeTab === 'library' ? 'active' : ''}`}
          onClick={() => setActiveTab('library')}
        >
          译码库
        </button>
        <button
          type="button"
          className={`dp-tab ${activeTab === 'rules' ? 'active' : ''}`}
          onClick={() => setActiveTab('rules')}
        >
          匹配规则
        </button>
      </div>

      {activeTab === 'library' ? (
        <>
          <div className="dp-filters">
            <div className="dp-filter-item">
              <label>译码版本</label>
              <input
                type="text"
                placeholder="请输入"
                value={libraryFilters.decodeVersion}
                onChange={(e) => setLibraryFilters({ ...libraryFilters, decodeVersion: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>事件版本</label>
              <input
                type="text"
                placeholder="请输入"
                value={libraryFilters.eventVersion}
                onChange={(e) => setLibraryFilters({ ...libraryFilters, eventVersion: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>最后修改</label>
              <input
                type="text"
                placeholder="请输入"
                value={libraryFilters.lastModifier}
                onChange={(e) => setLibraryFilters({ ...libraryFilters, lastModifier: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>创建时间</label>
              <input
                type="date"
                value={libraryFilters.createTime}
                onChange={(e) => setLibraryFilters({ ...libraryFilters, createTime: e.target.value })}
              />
            </div>
            <button type="button" className="dp-query-btn">
              查询
            </button>
          </div>
          <div className="dp-card-list">
            {filteredLibrary.map((item) => (
              <div
                key={item.id}
                className={`dp-card ${expandedId === item.id ? 'expanded' : ''}`}
                onClick={() => toggleExpand(item.id)}
              >
                <div className="dp-card-header">
                  <span className="dp-card-no">{item.id}</span>
                  <span className="dp-card-engine">{item.engineType}</span>
                  <span className="dp-card-version">{item.decodeVersion}</span>
                  <span className="dp-card-aircraft">飞机号 {item.aircraftNo}</span>
                  <span className="dp-card-time">{item.createTime}</span>
                  <span className="dp-card-arrow">{expandedId === item.id ? '▲' : '▼'}</span>
                </div>
                {expandedId === item.id && (
                  <div className="dp-card-body">
                    <div className="dp-card-row">
                      <span>参照版本</span>
                      <span>{item.refVersion || '-'}</span>
                    </div>
                    <div className="dp-card-row">
                      <span>事件版本</span>
                      <span>{item.eventVersion || '-'}</span>
                    </div>
                    {item.engineType.includes('717') && (
                      <div className="dp-card-row">
                        <span>word</span>
                        <span>{item.word}</span>
                      </div>
                    )}
                    <div className="dp-card-row">
                      <span>最后修改</span>
                      <span>{item.lastModifier}</span>
                    </div>
                    <div className="dp-card-actions" onClick={(e) => e.stopPropagation()}>
                      <button type="button" className="dp-action-btn" title="校验">
                        🛡️
                      </button>
                      <button
                        type="button"
                        className="dp-action-btn"
                        title="配置"
                        onClick={() => openConfigModal(item, 'library')}
                      >
                        ⚙️
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="dp-filters">
            <div className="dp-filter-item">
              <label>飞机号</label>
              <input
                type="text"
                placeholder="请输入"
                value={rulesFilters.aircraftNo}
                onChange={(e) => setRulesFilters({ ...rulesFilters, aircraftNo: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>压缩包规则</label>
              <input
                type="text"
                placeholder="请输入"
                value={rulesFilters.packageRule}
                onChange={(e) => setRulesFilters({ ...rulesFilters, packageRule: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>数据文件</label>
              <input
                type="text"
                placeholder="请输入"
                value={rulesFilters.dataFile}
                onChange={(e) => setRulesFilters({ ...rulesFilters, dataFile: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>译码版本</label>
              <input
                type="text"
                placeholder="请输入"
                value={rulesFilters.decodeVersion}
                onChange={(e) => setRulesFilters({ ...rulesFilters, decodeVersion: e.target.value })}
              />
            </div>
            <div className="dp-filter-item">
              <label>创建时间</label>
              <input
                type="date"
                value={rulesFilters.createTime}
                onChange={(e) => setRulesFilters({ ...rulesFilters, createTime: e.target.value })}
              />
            </div>
            <button type="button" className="dp-query-btn">
              查询
            </button>
          </div>
          <div className="dp-card-list">
            {filteredRules.map((item) => (
              <div
                key={item.id}
                className={`dp-card ${expandedId === item.id ? 'expanded' : ''}`}
                onClick={() => toggleExpand(item.id)}
              >
                <div className="dp-card-header">
                  <span className="dp-card-no">{item.id}</span>
                  <span className="dp-card-engine">{item.engineType}</span>
                  <span className="dp-card-version">{item.decodeVersion}</span>
                  <span className="dp-card-aircraft">适配 {item.aircraftNo}</span>
                  <span className="dp-card-time">{item.createTime}</span>
                  <span className="dp-card-arrow">{expandedId === item.id ? '▲' : '▼'}</span>
                </div>
                {expandedId === item.id && (
                  <div className="dp-card-body">
                    <div className="dp-card-row">
                      <span>数据文件</span>
                      <span>{item.dataFile}</span>
                    </div>
                    <div className="dp-card-row dp-card-row-long">
                      <span>压缩包规则</span>
                      <span className="dp-mono">{item.packageRule}</span>
                    </div>
                    <div className="dp-card-actions" onClick={(e) => e.stopPropagation()}>
                      <button type="button" className="dp-action-btn" title="校验">
                        🛡️
                      </button>
                      <button
                        type="button"
                        className="dp-action-btn"
                        title="配置"
                        onClick={() => openConfigModal(item, 'rules')}
                      >
                        ⚙️
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {configModalItem && (
        <DmcParamModal
          item={configModalItem}
          source={configModalSource}
          onClose={() => {
            setConfigModalItem(null)
            setConfigModalSource(null)
          }}
        />
      )}
    </div>
  )
}
