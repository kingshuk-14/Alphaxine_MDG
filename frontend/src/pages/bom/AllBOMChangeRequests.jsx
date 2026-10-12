import React, { useState, useEffect, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { bomAPI } from '../../utils/bomAPI'
import { Eye, CheckCircle, XCircle, Clock, AlertCircle, X, AlertTriangle } from 'lucide-react'
import AuditTrailTab from '../../components/workflow/AuditTrailTab'

// Modal Component for BOM Details
const DetailModal = ({ isOpen, onClose, bom }) => {
  const [activeTab, setActiveTab] = useState('DETAILS');

  useEffect(() => {
    if (isOpen) {
      setActiveTab('DETAILS');
    }
  }, [isOpen]);

  if (!isOpen || !bom) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Request: {bom.requestId}</h3>
            <p className="text-sm text-gray-500">{bom.description}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        
        {/* Tabs Header */}
        <div className="px-6 flex border-b border-gray-200 bg-gray-50">
          <button 
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'DETAILS' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('DETAILS')}
          >
            Request Details
          </button>
          <button 
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'AUDIT' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('AUDIT')}
          >
            Audit Trail
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {activeTab === 'DETAILS' ? (
            <>
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Status</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                bom.status === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200' :
                bom.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-200' :
                'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                {bom.status}
              </span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Priority</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                bom.priority === 'HIGH' ? 'bg-red-50 text-red-700 border-red-200' :
                bom.priority === 'MEDIUM' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                {bom.priority || 'LOW'}
              </span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Due Date</span>
              <span className="text-sm font-semibold text-gray-700">{bom.dueDate || 'N/A'}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-8">
             <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <span className="block text-xs font-semibold text-gray-400 uppercase mb-1">Requested By</span>
              <span className="text-sm font-semibold text-gray-700">{bom.submittedBy || 'Unknown'}</span>
            </div>
          </div>

          <div className="space-y-6">
            {(bom.partName || bom.usageName || bom.materialName) && (
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Material Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500">Part</label>
                    <p className="text-sm font-medium">{bom.partName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Usage</label>
                    <p className="text-sm font-medium">{bom.usageName || 'N/A'}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-gray-500">Material</label>
                    <p className="text-sm font-medium">{bom.materialName || 'N/A'}</p>
                  </div>
                </div>
              </section>
            )}

            <section>
              <div className="flex items-center justify-between mb-4 border-b pb-2">
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Change Reason & Explanation</h4>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700 italic">"{bom.reason || 'No reason provided'}"</p>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <label className="text-xs text-gray-500 block mb-1">Explanation</label>
                  <p className="text-sm text-gray-600">{bom.changeExplanation || 'No detailed explanation'}</p>
                </div>
              </div>
            </section>

            <section>
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">
                {bom.dynamicItems && bom.dynamicItems.length > 0 ? 'Custom / Uploaded Items' : 'Components'}
              </h4>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-bold">
                      <tr>
                        {bom.dynamicItems && bom.dynamicItems.length > 0 ? (
                          Object.keys(bom.dynamicItems[0])
                            .filter(key => key !== 'id' && key !== '_id')
                            .map((key) => (
                              <th key={key} className="px-4 py-3 whitespace-nowrap">{key}</th>
                            ))
                        ) : (
                          <>
                            <th className="px-4 py-3">Component #</th>
                            <th className="px-4 py-3">Description</th>
                            <th className="px-4 py-3">Qty</th>
                            <th className="px-4 py-3">UOM</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {bom.dynamicItems && bom.dynamicItems.length > 0 ? (
                        bom.dynamicItems.map((item, idx) => (
                          <tr key={idx} className="border-t border-gray-100 hover:bg-gray-50">
                            {Object.keys(item)
                              .filter(key => key !== 'id' && key !== '_id')
                              .map((key, i) => (
                                <td key={i} className="px-4 py-3 whitespace-nowrap text-gray-600">
                                  {item[key] != null ? String(item[key]) : ''}
                                </td>
                              ))}
                          </tr>
                        ))
                      ) : bom.components && bom.components.length > 0 ? (
                        bom.components.map((c, idx) => (
                          <tr key={idx} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 font-semibold">{c.componentNumber}</td>
                            <td className="px-4 py-3 text-gray-600">{c.description}</td>
                            <td className="px-4 py-3">{c.quantity}</td>
                            <td className="px-4 py-3 font-medium text-gray-500">{c.unitOfMeasure}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="100%" className="px-4 py-6 text-center text-gray-400">No items added</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
          </>
          ) : (
            <AuditTrailTab requestId={bom.requestId} />
          )}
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

export default function AllBOMChangeRequests() {
  const { user, permissions } = useContext(AuthContext)
  const hasUseAccess = user?.role === 'SUPER_ADMIN' || permissions['BOM Requests All'] === 'USE'
  const isReadOnly = !hasUseAccess
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedBom, setSelectedBom] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchRequests = async () => {
    try {
      setLoading(true)
      const res = await bomAPI.getBomList()
      if (res.success) {
        setRequests(res.data)
      }
    } catch (err) {
      setError('Failed to load change requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const handleStatusChange = async (id, status) => {
    try {
      const res = await bomAPI.updateStatus(id, status)
      if (res.success) {
        fetchRequests()
      }
    } catch (err) {
      alert('Failed to update status')
    }
  }

  const openViewModal = (bom) => {
    setSelectedBom(bom)
    setIsModalOpen(true)
  }

  const getStatusBadge = (status) => {
    const s = status?.toUpperCase() || 'SUBMITTED';
    if (s === 'APPROVED') {
      return <span className="px-3 py-1 text-xs font-bold text-green-700 bg-green-100 rounded-full flex items-center gap-1.5 w-fit"><CheckCircle size={14} /> APPROVED</span>;
    } else if (s === 'REJECTED') {
      return <span className="px-3 py-1 text-xs font-bold text-red-700 bg-red-100 rounded-full flex items-center gap-1.5 w-fit"><AlertCircle size={14} /> REJECTED</span>;
    } else {
      return <span className="px-3 py-1 text-xs font-bold text-amber-700 bg-amber-100 rounded-full flex items-center gap-1.5 w-fit"><Clock size={14} /> SUBMITTED</span>;
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All BOM Change Requests</h1>
          <p className="text-gray-500">Track and manage all submitted Bill of Materials changes</p>
        </div>
        <button 
          onClick={fetchRequests}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          Refresh List
        </button>
      </div>

      {isReadOnly && (
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
          <AlertTriangle size={18} className="flex-shrink-0" />
          You have Read Only access. You can view the requests but cannot approve or reject them.
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Request ID</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Requested By</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">Loading requests...</td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">No BOM change requests found</td>
                </tr>
              ) : (
                requests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50/50 transition group">
                    <td className="px-6 py-5">
                      <div className="text-sm font-bold text-gray-900 mb-0.5">{request.requestId}</div>
                      <div className="text-xs text-gray-400 font-medium truncate max-w-[150px]">{request.description}</div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm font-semibold text-gray-800">
                        {request.createdAt ? new Date(typeof request.createdAt === 'string' && !request.createdAt.includes('Z') && !request.createdAt.includes('+') ? request.createdAt + 'Z' : request.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}
                      </div>
                      <div className="text-xs text-gray-500">IST</div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm font-medium text-gray-900">{request.submittedBy || 'Unknown'}</div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-xs font-bold text-gray-500 py-1 px-2 rounded-md bg-gray-100 border border-gray-200 capitalize">
                        {request.type}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      {getStatusBadge(request.status)}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openViewModal(request)}
                          className="p-2 border-[1.5px] border-[#d97706] text-[#d97706] rounded-md hover:bg-[#d97706]/10 transition"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => request.status === 'SUBMITTED' && !isReadOnly && handleStatusChange(request.id, 'APPROVED')}
                          disabled={request.status !== 'SUBMITTED' || isReadOnly}
                          className={`p-2 bg-[#16a34a] text-white rounded-md transition ${request.status !== 'SUBMITTED' || isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#15803d]'}`}
                          title="Approve Request"
                        >
                          <CheckCircle size={18} />
                        </button>
                        <button
                          onClick={() => request.status === 'SUBMITTED' && !isReadOnly && handleStatusChange(request.id, 'REJECTED')}
                          disabled={request.status !== 'SUBMITTED' || isReadOnly}
                          className={`p-2 bg-[#dc2626] text-white rounded-md transition ${request.status !== 'SUBMITTED' || isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#b91c1c]'}`}
                          title="Reject Request"
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <DetailModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        bom={selectedBom} 
      />
    </div>
  )
}
