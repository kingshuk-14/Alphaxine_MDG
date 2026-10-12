import React from 'react'
import { X } from 'lucide-react'

export default function ViewGovernanceRuleModal({ rule, onClose }) {
  if (!rule) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Rule: {rule.ruleId}</h3>
            <p className="text-sm text-gray-500">{rule.ruleName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Domain</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">
                {rule.domain}
              </span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Type</span>
              <span className="text-sm font-semibold text-gray-700">{rule.ruleType}</span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Severity</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                rule.severity === 'Critical' ? 'bg-red-50 text-red-700' :
                rule.severity === 'High' ? 'bg-orange-50 text-orange-700' :
                'bg-blue-50 text-blue-700'
              }`}>
                {rule.severity}
              </span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Status</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                rule.status === 'Active' ? 'bg-green-50 text-green-700' :
                rule.status === 'Inactive' ? 'bg-gray-50 text-gray-700' :
                'bg-yellow-50 text-yellow-700'
              }`}>
                {rule.status}
              </span>
            </div>
          </div>

          <div className="space-y-6">
            <section>
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Rule Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 font-medium">Rule ID</label>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{rule.ruleId}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 font-medium">Rule Name</label>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{rule.ruleName}</p>
                </div>
              </div>
            </section>

            <section>
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Timestamps</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 font-medium">Created</label>
                  <p className="text-sm text-gray-700 mt-1">
                    {rule.createdAt ? new Date(typeof rule.createdAt === 'string' && !rule.createdAt.includes('Z') && !rule.createdAt.includes('+') ? rule.createdAt + 'Z' : rule.createdAt).toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 font-medium">Last Modified</label>
                  <p className="text-sm text-gray-700 mt-1">
                    {rule.lastModified ? new Date(typeof rule.lastModified === 'string' && !rule.lastModified.includes('Z') && !rule.lastModified.includes('+') ? rule.lastModified + 'Z' : rule.lastModified).toLocaleString() : 'N/A'}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
        
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
