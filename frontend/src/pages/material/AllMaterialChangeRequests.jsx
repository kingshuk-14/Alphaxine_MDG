import React, { useState, useEffect, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { materialAPI } from '../../utils/materialAPI'
import { X, Check, AlertTriangle, Clock, Eye, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import AuditTrailTab from '../../components/workflow/AuditTrailTab'

export default function AllMaterialChangeRequests() {
  const { user, permissions } = useContext(AuthContext)
  const hasUseAccess = user?.role === 'SUPER_ADMIN' || permissions['Material Requests All'] === 'USE'
  const isReadOnly = !hasUseAccess
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState('DETAILS')

  const loadRequests = async () => {
    try {
      setLoading(true)
      const response = await materialAPI.getAllMaterialChangeRequests()
      if (response.success) {
        setRequests(response.data)
      } else {
        setError(response.message)
      }
    } catch (err) {
      console.error('Error loading requests:', err)
      setError('Failed to load change requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleView = (request) => {
    setSelectedRequest(request)
    setActiveTab('DETAILS')
    setShowModal(true)
  }

  const handleApprove = async (requestId) => {
    if (!confirm('Are you sure you want to approve this request?')) return
    try {
      const response = await materialAPI.approveMaterialRequest(requestId)
      if (response.success) {
        alert('Request approved successfully')
        setShowModal(false)
        loadRequests()
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  const handleReject = async (requestId) => {
    const reason = prompt('Please enter rejection reason (optional):')
    if (reason === null) return // Cancelled
    
    try {
      const response = await materialAPI.rejectMaterialRequest(requestId)
      if (response.success) {
        alert('Request rejected successfully')
        setShowModal(false)
        loadRequests()
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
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
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">All Material ChangeRequests</h1>
        <button 
          onClick={loadRequests}
          className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
        >
          Refresh
        </button>
      </div>

      {isReadOnly && (
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
          <AlertTriangle size={18} className="flex-shrink-0" />
          You have Read Only access. You can view the requests but cannot approve or reject them.
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading requests...</div>
        ) : error ? (
          <div className="p-12 text-center text-red-500">{error}</div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No change requests found</div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 text-sm">
              {requests.map((request) => (
                <tr key={request.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-indigo-600 font-mono">{request.requestId}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900">{request.materialName}</div>
                    <div className="text-gray-500 text-xs">{request.materialNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-medium">{request.submittedBy || 'Unknown'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">{request.materialTypeName}</td>
                  <td className="px-6 py-4">{getStatusBadge(request.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleView(request)}
                        className="p-2 border-[1.5px] border-[#d97706] text-[#d97706] rounded-md hover:bg-[#d97706]/10 transition"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => request.status === 'SUBMITTED' && !isReadOnly && handleApprove(request.requestId)}
                        disabled={request.status !== 'SUBMITTED' || isReadOnly}
                        className={`p-2 bg-[#16a34a] text-white rounded-md transition ${request.status !== 'SUBMITTED' || isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#15803d]'}`}
                        title="Approve Request"
                      >
                        <CheckCircle size={18} />
                      </button>
                      <button
                        onClick={() => request.status === 'SUBMITTED' && !isReadOnly && handleReject(request.requestId)}
                        disabled={request.status !== 'SUBMITTED' || isReadOnly}
                        className={`p-2 bg-[#dc2626] text-white rounded-md transition ${request.status !== 'SUBMITTED' || isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#b91c1c]'}`}
                        title="Reject Request"
                      >
                        <XCircle size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Details Modal */}
      {showModal && selectedRequest && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={() => setShowModal(false)}>
              <div className="absolute inset-0 bg-gray-900 opacity-75"></div>
            </div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-white px-8 pt-6 pb-6">
                <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                       Request Details
                    </h3>
                    <p className="text-gray-500 font-mono text-sm mt-1">{selectedRequest.requestId}</p>
                  </div>
                  <button 
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Tabs Header */}
                <div className="flex border-b border-gray-200 mb-6">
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

                {activeTab === 'DETAILS' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column: Core Info */}
                  <div className="space-y-6">
                    <section>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Basic Information</h4>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Material Name</p>
                          <p className="font-semibold text-gray-900">{selectedRequest.materialName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Material Code</p>
                          <p className="font-semibold text-gray-900">{selectedRequest.materialNumber}</p>
                        </div>
                        <div className="flex justify-between border-t border-gray-200 mt-2 pt-2">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Type</p>
                            <p className="text-sm font-medium">{selectedRequest.materialTypeName}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500 mb-1">Status</p>
                            {getStatusBadge(selectedRequest.status)}
                          </div>
                        </div>
                      </div>
                    </section>

                    <section>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Classification</h4>
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div className="flex justify-between">
                          <p className="text-sm text-gray-600">Material Group</p>
                          <p className="text-sm font-semibold">{selectedRequest.materialGroupName}</p>
                        </div>
                        <div className="flex justify-between border-t border-gray-200 pt-2">
                          <p className="text-sm text-gray-600">Base UOM</p>
                          <p className="text-sm font-semibold">{selectedRequest.unitOfMeasureName}</p>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Right Column: Descriptions */}
                  <div className="space-y-6">
                    <section>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Narrative</h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-2">Description</p>
                          <div className="bg-indigo-50/50 rounded-lg p-3 text-sm text-gray-700 italic border-l-4 border-indigo-200">
                             "{selectedRequest.description || 'No description provided'}"
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-2">Reason for Change</p>
                          <div className="bg-orange-50/50 rounded-lg p-3 text-sm text-gray-700 border-l-4 border-orange-200 flex gap-2">
                            <AlertTriangle size={16} className="text-orange-400 shrink-0 mt-0.5" />
                            <span>{selectedRequest.reasonForChange || 'No reason provided'}</span>
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
                ) : (
                  <AuditTrailTab requestId={selectedRequest.requestId} />
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="bg-gray-50 px-8 py-4 flex justify-end gap-3 border-t border-gray-100">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition"
                >
                  Close
                </button>
                {selectedRequest.status === 'SUBMITTED' && (
                  <>
                    <button
                      onClick={() => handleReject(selectedRequest.requestId)}
                      disabled={isReadOnly}
                      className={`px-6 py-2 bg-red-600 text-white rounded-lg font-medium transition ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-700'}`}
                    >
                      Reject Request
                    </button>
                    <button
                      onClick={() => handleApprove(selectedRequest.requestId)}
                      disabled={isReadOnly}
                      className={`px-6 py-2 bg-green-600 text-white rounded-lg font-medium shadow-sm transition ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700'}`}
                    >
                      Approve & Create Master
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
