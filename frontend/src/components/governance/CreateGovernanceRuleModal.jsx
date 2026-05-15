import React, { useState, useEffect } from 'react'
import { X, Plus } from 'lucide-react'

export default function CreateGovernanceRuleModal({ onClose, onCreateRule }) {
  const [formData, setFormData] = useState({
    ruleId: '',
    ruleName: '',
    domain: '',
    ruleType: '',
    severity: '',
    status: ''
  })

  const [errors, setErrors] = useState({})
  const [domains, setDomains] = useState([])
  const [ruleTypes, setRuleTypes] = useState([])
  const [severities, setSeverities] = useState([])
  const [statuses, setStatuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(null)
  const [newItemName, setNewItemName] = useState('')

  useEffect(() => {
    fetchMasterData()
  }, [])

  const fetchMasterData = async () => {
    try {
      setLoading(true)
      const [domainsRes, typesRes, severitiesRes, statusesRes] = await Promise.all([
        fetch('/api/governance/master-data/domains'),
        fetch('/api/governance/master-data/rule-types'),
        fetch('/api/governance/master-data/severities'),
        fetch('/api/governance/master-data/statuses')
      ])

      const domainsData = await domainsRes.json()
      const typesData = await typesRes.json()
      const severitiesData = await severitiesRes.json()
      const statusesData = await statusesRes.json()

      setDomains(domainsData)
      setRuleTypes(typesData)
      setSeverities(severitiesData)
      setStatuses(statusesData)

      // Set default values
      if (domainsData.length > 0 && !formData.domain) {
        setFormData(prev => ({ ...prev, domain: domainsData[0].domainName }))
      }
      if (typesData.length > 0 && !formData.ruleType) {
        setFormData(prev => ({ ...prev, ruleType: typesData[0].typeName }))
      }
      if (severitiesData.length > 0 && !formData.severity) {
        setFormData(prev => ({ ...prev, severity: severitiesData[0].severityName }))
      }
      if (statusesData.length > 0 && !formData.status) {
        setFormData(prev => ({ ...prev, status: statusesData[0].statusName }))
      }
    } catch (error) {
      console.error('Error fetching master data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddNewItem = async (type) => {
    try {
      const endpoints = {
        domain: '/api/governance/master-data/domains',
        ruleType: '/api/governance/master-data/rule-types',
        severity: '/api/governance/master-data/severities',
        status: '/api/governance/master-data/statuses'
      }

      const payload = {
        domain: { domainName: newItemName, description: '' },
        ruleType: { typeName: newItemName, description: '' },
        severity: { severityName: newItemName, description: '' },
        status: { statusName: newItemName, description: '' }
      }[type]

      const response = await fetch(endpoints[type], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        const newItem = await response.json()
        
        if (type === 'domain') {
          setDomains([...domains, newItem])
          setFormData(prev => ({ ...prev, domain: newItem.domainName }))
        } else if (type === 'ruleType') {
          setRuleTypes([...ruleTypes, newItem])
          setFormData(prev => ({ ...prev, ruleType: newItem.typeName }))
        } else if (type === 'severity') {
          setSeverities([...severities, newItem])
          setFormData(prev => ({ ...prev, severity: newItem.severityName }))
        } else if (type === 'status') {
          setStatuses([...statuses, newItem])
          setFormData(prev => ({ ...prev, status: newItem.statusName }))
        }
        
        setShowAddModal(null)
        setNewItemName('')
      }
    } catch (error) {
      console.error('Error adding new item:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.ruleName.trim()) {
      newErrors.ruleName = 'Rule Name is required'
    }
    if (!formData.ruleId.trim()) {
      newErrors.ruleId = 'Rule ID is required'
    }
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = validateForm()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    onCreateRule(formData)
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Create Governance Rule</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Rule Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              RULE NAME <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              name="ruleName"
              value={formData.ruleName}
              onChange={handleChange}
              placeholder="e.g. Mandatory Components Check"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.ruleName
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-red-600'
              }`}
            />
            {errors.ruleName && (
              <p className="text-red-600 text-sm mt-1">{errors.ruleName}</p>
            )}
          </div>

          {/* Two Column Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Domain */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                DOMAIN
              </label>
              <div className="flex gap-2">
                <select
                  name="domain"
                  value={formData.domain}
                  onChange={handleChange}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="">Select Domain</option>
                  {domains.map(d => (
                    <option key={d.id} value={d.domainName}>{d.domainName}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddModal('domain')}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  title="Add new domain"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Rule Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                RULE TYPE
              </label>
              <div className="flex gap-2">
                <select
                  name="ruleType"
                  value={formData.ruleType}
                  onChange={handleChange}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="">Select Type</option>
                  {ruleTypes.map(t => (
                    <option key={t.id} value={t.typeName}>{t.typeName}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddModal('ruleType')}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  title="Add new rule type"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Two Column Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Severity */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                SEVERITY
              </label>
              <div className="flex gap-2">
                <select
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="">Select Severity</option>
                  {severities.map(s => (
                    <option key={s.id} value={s.severityName}>{s.severityName}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddModal('severity')}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  title="Add new severity"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                STATUS
              </label>
              <div className="flex gap-2">
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="">Select Status</option>
                  {statuses.map(s => (
                    <option key={s.id} value={s.statusName}>{s.statusName}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddModal('status')}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  title="Add new status"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Rule ID (Optional) */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              RULE ID <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              name="ruleId"
              value={formData.ruleId}
              onChange={handleChange}
              placeholder="e.g. BR-101"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.ruleId
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-red-600'
              }`}
            />
            {errors.ruleId && (
              <p className="text-red-600 text-sm mt-1">{errors.ruleId}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
            >
              Create Rule
            </button>
          </div>
        </form>
      </div>

      {/* Add New Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-xs mx-4">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">
                Add {showAddModal === 'domain' ? 'Domain' : showAddModal === 'ruleType' ? 'Rule Type' : showAddModal === 'severity' ? 'Severity' : 'Status'}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(null)
                  setNewItemName('')
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder={`Enter ${showAddModal} name`}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowAddModal(null)
                    setNewItemName('')
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleAddNewItem(showAddModal)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
