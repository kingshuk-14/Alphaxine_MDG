import React, { useState, useEffect } from 'react'
import { Plus, Eye, Edit2, Trash2, X } from 'lucide-react'
import CreateGovernanceRuleModal from '../../components/governance/CreateGovernanceRuleModal'
import ViewGovernanceRuleModal from '../../components/governance/ViewGovernanceRuleModal'
import EditGovernanceRuleModal from '../../components/governance/EditGovernanceRuleModal'

export default function Rules() {
  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedRule, setSelectedRule] = useState(null)
  const [statistics, setStatistics] = useState({
    totalRules: 0,
    activeRules: 0,
    criticalRules: 0,
    violationsToday: 0
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [filterDomain, setFilterDomain] = useState('All')

  useEffect(() => {
    fetchRulesData()
  }, [])

  const fetchRulesData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/governance/rules/statistics')
      const data = await response.json()
      const rulesList = data.rules || []
      const totalRules = rulesList.length
      const activeRules = rulesList.filter(r => (r.status || '').toUpperCase() === 'ACTIVE').length
      const criticalRules = rulesList.filter(r => (r.severity || '').toUpperCase() === 'CRITICAL' || (r.severity || '').toUpperCase() === 'HIGH').length
      setStatistics({
        totalRules: data.totalRules || totalRules,
        activeRules: activeRules || data.activeRules || 0,
        criticalRules: criticalRules || data.criticalRules || 0,
        violationsToday: data.violationsToday || 0
      })
      setRules(rulesList)
    } catch (error) {
      console.error('Error fetching rules:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateRule = async (newRule) => {
    try {
      const response = await fetch('/api/governance/rules', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newRule)
      })
      if (response.ok) {
        setShowCreateModal(false)
        await fetchRulesData()
      }
    } catch (error) {
      console.error('Error creating rule:', error)
    }
  }

  const handleUpdateRule = async (id, updatedRule) => {
    try {
      const response = await fetch(`/api/governance/rules/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedRule)
      })
      if (response.ok) {
        setShowEditModal(false)
        setSelectedRule(null)
        await fetchRulesData()
      }
    } catch (error) {
      console.error('Error updating rule:', error)
    }
  }

  const handleDeleteRule = async (id) => {
    if (window.confirm('Are you sure you want to delete this governance rule?')) {
      try {
        const response = await fetch(`/api/governance/rules/${id}`, {
          method: 'DELETE'
        })
        if (response.ok) {
          await fetchRulesData()
        }
      } catch (error) {
        console.error('Error deleting rule:', error)
      }
    }
  }

  const openViewModal = (rule) => {
    setSelectedRule(rule)
    setShowViewModal(true)
  }

  const openEditModal = (rule) => {
    setSelectedRule(rule)
    setShowEditModal(true)
  }

  const filteredRules = rules.filter(rule => {
    const matchesSearch = rule.ruleId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.ruleName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDomain = filterDomain === 'All' || rule.domain === filterDomain
    return matchesSearch && matchesDomain
  })

  const uniqueDomains = ['All', ...new Set(rules.map(r => r.domain))]

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Governance Rules</h1>
          <p className="text-gray-600 text-sm mt-2">Define and manage data governance rules across all master data domains.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-lg flex items-center gap-2"
        >
          <Plus size={20} />
          Create Rule
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total Rules</p>
          <p className="text-3xl font-bold text-red-600 mt-2">{statistics.totalRules}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Active</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{statistics.activeRules}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Critical</p>
          <p className="text-3xl font-bold text-red-600 mt-2">{statistics.criticalRules}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Violations (Today)</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">{statistics.violationsToday}</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Search Rule ID or Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
          />
          <select 
            value={filterDomain}
            onChange={(e) => setFilterDomain(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            {uniqueDomains.map(domain => (
              <option key={domain} value={domain}>Domain: {domain}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Rules Table */}
      <div className="bg-white rounded-lg shadow">
        <table className="w-full">
          <thead className="bg-gray-100 border-b border-gray-300">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">RULE ID</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">RULE NAME</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">DOMAIN</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">TYPE</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">SEVERITY</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">STATUS</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">LAST MODIFIED</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="px-6 py-8 text-center text-gray-600">
                  Loading rules...
                </td>
              </tr>
            ) : filteredRules.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-8 text-center text-gray-600">
                  No governance rules found.
                </td>
              </tr>
            ) : (
              filteredRules.map((rule) => (
                <tr key={rule.id} className="border-b border-gray-200 hover:bg-gray-50 group">
                  <td className="px-6 py-4 text-sm font-semibold text-red-600">{rule.ruleId}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{rule.ruleName}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="inline-block px-3 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold">
                      ◉ {rule.domain}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">{rule.ruleType}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`inline-block px-3 py-1 rounded text-xs font-semibold ${
                      (rule.severity || '').toUpperCase() === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                      (rule.severity || '').toUpperCase() === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                      (rule.severity || '').toUpperCase() === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {rule.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`inline-block px-3 py-1 rounded text-xs font-semibold ${
                      (rule.status || '').toUpperCase() === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      (rule.status || '').toUpperCase() === 'INACTIVE' ? 'bg-gray-100 text-gray-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {rule.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {rule.lastModified ? new Date(rule.lastModified).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openViewModal(rule)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => openEditModal(rule)}
                        className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                        title="Edit Rule"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteRule(rule.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Governance Rule Modal */}
      {showCreateModal && (
        <CreateGovernanceRuleModal
          onClose={() => setShowCreateModal(false)}
          onCreateRule={handleCreateRule}
        />
      )}

      {/* View Governance Rule Modal */}
      {showViewModal && selectedRule && (
        <ViewGovernanceRuleModal
          rule={selectedRule}
          onClose={() => {
            setShowViewModal(false)
            setSelectedRule(null)
          }}
        />
      )}

      {/* Edit Governance Rule Modal */}
      {showEditModal && selectedRule && (
        <EditGovernanceRuleModal
          rule={selectedRule}
          onClose={() => {
            setShowEditModal(false)
            setSelectedRule(null)
          }}
          onUpdateRule={handleUpdateRule}
        />
      )}
    </div>
  )
}
