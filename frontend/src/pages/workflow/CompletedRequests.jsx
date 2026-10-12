import React, { useState, useEffect, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { workflowAPI } from '../../utils/workflowAPI'
import { Eye, CheckCircle, AlertCircle, X, DownloadCloud, Filter, Download, Clock, Search, Package, Wrench, Upload, Building, Layers, Users } from 'lucide-react'
import AuditTrailModal from '../../components/workflow/AuditTrailModal'

// Modal Component for Request Details
const CompletedDetailModal = ({ isOpen, onClose, request }) => {
  if (!isOpen || !request) return null

  const getModalContent = (request) => {
    switch (request.type) {
      case 'MATERIAL':
        return (
          <>
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Status</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                  <CheckCircle size={12} /> {request.status}
                </span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Material Number</span>
                <span className="text-sm font-mono font-semibold text-indigo-600">{request.materialNumber}</span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Material Type</span>
                <span className="text-sm font-medium text-gray-700">{request.materialTypeName || 'N/A'}</span>
              </div>
            </div>
            <div className="space-y-6">
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Material Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500 font-semibold">Material Name</label>
                    <p className="text-sm font-medium text-gray-900">{request.materialName}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 font-semibold">Material Group</label>
                    <p className="text-sm font-medium text-gray-700">{request.materialGroupName || 'N/A'}</p>
                  </div>
                </div>
              </section>
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Description</h4>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <p className="text-sm text-gray-700">{request.description || 'No description provided'}</p>
                </div>
              </section>
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Reason for Change</h4>
                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                  <p className="text-sm text-green-900">{request.reasonForChange || 'No reason provided'}</p>
                </div>
              </section>
            </div>
          </>
        )
      case 'BOM':
        return (
          <>
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Status</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                  <CheckCircle size={12} /> {request.status}
                </span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Priority</span>
                <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${
                  request.priority === 'HIGH' ? 'bg-red-50 text-red-700 border-red-200' :
                  request.priority === 'MEDIUM' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                  'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  {request.priority || 'LOW'}
                </span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Due Date</span>
                <span className="text-sm font-medium text-gray-700">{request.dueDate || 'N/A'}</span>
              </div>
            </div>
            <div className="space-y-6">
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Material Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500 font-semibold">Part</label>
                    <p className="text-sm font-medium">{request.partName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 font-semibold">Material</label>
                    <p className="text-sm font-medium">{request.materialName || 'N/A'}</p>
                  </div>
                </div>
              </section>
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Change Information</h4>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <label className="text-xs text-gray-500 font-semibold block mb-1">Reason</label>
                    <p className="text-sm text-gray-700 italic">"{request.reason || 'No reason provided'}"</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <label className="text-xs text-green-600 font-semibold block mb-1">Change Explanation</label>
                    <p className="text-sm text-green-900">{request.changeExplanation || 'No explanation provided'}</p>
                  </div>
                </div>
              </section>
            </div>
          </>
        )
      case 'VENDOR':
        return (
          <>
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Status</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                  <CheckCircle size={12} /> {request.status}
                </span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Vendor Number</span>
                <span className="text-sm font-mono font-semibold text-indigo-600">{request.vendorNumber}</span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <span className="block text-xs font-semibold text-gray-400 uppercase mb-2">Vendor Type</span>
                <span className="text-sm font-medium text-gray-700">{request.vendorTypeName || 'N/A'}</span>
              </div>
            </div>
            <div className="space-y-6">
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Vendor Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500 font-semibold">Vendor Name</label>
                    <p className="text-sm font-medium text-gray-900">{request.vendorName}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 font-semibold">Country</label>
                    <p className="text-sm font-medium text-gray-700">{request.countryName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 font-semibold">Currency</label>
                    <p className="text-sm font-medium text-gray-700">{request.currencyName || 'N/A'}</p>
                  </div>
                </div>
              </section>
              <section>
                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2">Reason for Change</h4>
                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                  <p className="text-sm text-green-900">{request.reasonForChange || 'No reason provided'}</p>
                </div>
              </section>
            </div>
          </>
        )
      default:
        return <p className="text-gray-500">Unknown request type</p>
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-green-50 to-emerald-50 sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                request.type === 'MATERIAL' ? 'bg-purple-200 text-purple-800' :
                request.type === 'BOM' ? 'bg-blue-200 text-blue-800' :
                'bg-orange-200 text-orange-800'
              }`}>
                {request.type}
              </span>
              <h3 className="text-xl font-bold text-gray-800">{request.requestId || request.vendorNumber}</h3>
            </div>
            <p className="text-sm text-gray-500 mt-1">{request.type === 'VENDOR' ? request.vendorName : (request.materialName || request.partName)}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1">
          {getModalContent(request)}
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

export default function CompletedRequests() {
  const { permissions, user } = useContext(AuthContext)
  const [completedRequests, setCompletedRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false)
  const [auditRequestId, setAuditRequestId] = useState('')
  const [auditRequestTitle, setAuditRequestTitle] = useState('')
  const [auditRequestSubtitle, setAuditRequestSubtitle] = useState('')
  const [counts, setCounts] = useState({ material: 0, bom: 0, bomUpload: 0, vendor: 0, total: 0 })
  const [filterType, setFilterType] = useState('ALL')
  const [selectedUsers, setSelectedUsers] = useState([])
  const [isUserFilterOpen, setIsUserFilterOpen] = useState(false)

  const uniqueUsers = [...new Set(completedRequests.map(r => r.submittedBy || 'Unknown'))].filter(Boolean).sort()

  const toggleUserFilter = (u) => {
    setSelectedUsers(prev => 
      prev.includes(u) ? prev.filter(user => user !== u) : [...prev, u]
    )
  }

  const fetchCompletedRequests = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await workflowAPI.getCompletedRequests()
      if (response.success) {
        let allRequests = response.data || []

        // Apply domain filters based on user permissions
        const isSuperAdmin = user?.role === 'SUPER_ADMIN';
        const filtersStr = permissions['Workflow Completed_FILTERS'];
        const allowedDomains = filtersStr ? filtersStr.split(',') : ['BOM', 'MATERIAL', 'VENDOR'];

        let filteredRequests = allRequests;
        if (!isSuperAdmin && filtersStr) {
          filteredRequests = allRequests.filter(req => {
            if (req.type === 'BOM' || req.type === 'BOM_UPLOAD') return allowedDomains.includes('BOM');
            if (req.type === 'MATERIAL') return allowedDomains.includes('MATERIAL');
            if (req.type === 'VENDOR') return allowedDomains.includes('VENDOR');
            return false;
          });
        }

        const materialCompletedCount = filteredRequests.filter(r => r.type === 'MATERIAL').length;
        const bomCompletedCount = filteredRequests.filter(r => r.type === 'BOM').length;
        const bomUploadCompletedCount = filteredRequests.filter(r => r.type === 'BOM_UPLOAD').length;
        const vendorCompletedCount = filteredRequests.filter(r => r.type === 'VENDOR').length;

        setCompletedRequests(filteredRequests)
        setCounts({
          material: materialCompletedCount,
          bom: bomCompletedCount,
          bomUpload: bomUploadCompletedCount,
          vendor: vendorCompletedCount,
          total: materialCompletedCount + bomCompletedCount + bomUploadCompletedCount + vendorCompletedCount
        })
      } else {
        setError(response.message || 'Failed to load completed requests')
      }
    } catch (err) {
      console.error('Error fetching completed requests:', err)
      setError('Failed to load completed requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompletedRequests()
  }, [])

  const handleView = (request) => {
    setSelectedRequest(request)
    setIsModalOpen(true)
  }

  const handleOpenAuditTrail = (request) => {
    const rId = request.requestId || request.vendorNumber;
    const title = request.type === 'MATERIAL' ? 'Material Update' : 
                  request.type === 'BOM' ? 'BOM Update' : 
                  request.type === 'VENDOR' ? 'Vendor Update' : 'BOM Upload';
    const subtitle = request.type === 'VENDOR' ? request.vendorName : request.type === 'BOM_UPLOAD' ? request.description : (request.materialName || request.partName);
    
    setAuditRequestId(rId);
    setAuditRequestTitle(title);
    setAuditRequestSubtitle(subtitle);
    setIsAuditModalOpen(true);
  }

  const getTypeIcon = (type) => {
    return type === 'MATERIAL' ? <Package size={16} /> : (type === 'BOM' || type === 'BOM_UPLOAD') ? <Layers size={16} /> : <Users size={16} />
  }

  const getTypeBadgeColor = () => {
    return 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const filteredRequests = filterType === 'ALL' 
    ? completedRequests 
    : completedRequests.filter(r => r.type === filterType)

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Completed Requests</h1>
              <p className="text-gray-600 mt-2">View all approved Material, BOM, and Vendor change requests</p>
            </div>
            <button 
              onClick={fetchCompletedRequests}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:bg-gray-400 font-medium flex items-center gap-2"
            >
              {loading ? '⟳ Loading...' : '↻ Refresh'}
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-gray-100 rounded-lg shadow border-l-4 border-gray-200 p-4">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Total Completed</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{counts.total}</p>
            </div>
            <div className="bg-gray-100 rounded-lg shadow border-l-4 border-gray-200 p-4">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Material</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{counts.material}</p>
            </div>
            <div className="bg-gray-100 rounded-lg shadow border-l-4 border-gray-200 p-4">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">BOM</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{counts.bom}</p>
            </div>
            <div className="bg-gray-100 rounded-lg shadow border-l-4 border-gray-200 p-4">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Vendor</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{counts.vendor}</p>
            </div>
            <div className="bg-gray-100 rounded-lg shadow border-l-4 border-gray-200 p-4">
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Success Rate</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">100%</p>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filterType === 'ALL'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            All Types
          </button>
          <button
            onClick={() => setFilterType('MATERIAL')}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-1 ${
              filterType === 'MATERIAL'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Package size={16} className="inline mr-1" /> Material ({counts.material})
          </button>
          <button
            onClick={() => setFilterType('BOM')}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-1 ${
              filterType === 'BOM'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Layers size={16} className="inline mr-1" /> BOM ({counts.bom})
          </button>
          <button
            onClick={() => setFilterType('BOM_UPLOAD')}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-1 ${
              filterType === 'BOM_UPLOAD'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Layers size={16} className="inline mr-1" /> BOM Upload ({counts.bomUpload})
          </button>
          <button
            onClick={() => setFilterType('VENDOR')}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-1 ${
              filterType === 'VENDOR'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Users size={16} className="inline mr-1" /> Vendor ({counts.vendor})
          </button>
          
          <div className="relative ml-auto">
            <button 
              onClick={() => setIsUserFilterOpen(!isUserFilterOpen)}
              className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 border ${selectedUsers.length > 0 ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
            >
              <Filter size={16} /> 
              Requested By {selectedUsers.length > 0 && `(${selectedUsers.length})`}
            </button>
            
            {isUserFilterOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsUserFilterOpen(false)}></div>
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 z-20 py-2 max-h-60 overflow-y-auto">
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase border-b border-gray-100 mb-1 flex justify-between items-center">
                    Filter by User
                    {selectedUsers.length > 0 && (
                      <button onClick={() => setSelectedUsers([])} className="text-indigo-600 hover:underline">Clear</button>
                    )}
                  </div>
                  {uniqueUsers.map(u => (
                    <label key={u} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                        checked={selectedUsers.includes(u)}
                        onChange={() => toggleUserFilter(u)}
                      />
                      <span className="text-sm text-gray-700 truncate">{u}</span>
                    </label>
                  ))}
                  {uniqueUsers.length === 0 && (
                    <div className="px-4 py-2 text-sm text-gray-500 italic">No users found</div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              </div>
              <p className="text-gray-500 mt-4">Loading completed requests...</p>
            </div>
          ) : error ? (
            <div className="p-12">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex gap-4">
                <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-red-900">Error</h3>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
              </div>
            </div>
          ) : (() => {
            const baseFilteredRequests = filterType === 'ALL' 
              ? completedRequests 
              : completedRequests.filter(r => r.type === filterType)
            const filteredRequests = selectedUsers.length === 0 
              ? baseFilteredRequests 
              : baseFilteredRequests.filter(r => selectedUsers.includes(r.submittedBy || 'Unknown'))
            return filteredRequests.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle className="text-green-500 mx-auto mb-4" size={48} />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Completed Requests</h3>
              <p className="text-gray-600">
                {filterType === 'ALL' 
                  ? 'No approved requests found yet.' 
                  : `No approved ${filterType.toLowerCase()} requests found.`
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Request/Vendor ID</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Details</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Requested By</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Approved Date</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredRequests.map((request) => (
                    <tr key={`${request.type}-${request.id}`} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${getTypeBadgeColor(request.type)}`}>
                          <span>{getTypeIcon(request.type)}</span>
                          {request.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button 
                          onClick={() => handleOpenAuditTrail(request)}
                          className="font-mono font-semibold text-green-600 hover:text-green-800 hover:underline text-sm transition-all"
                          title="View Audit Trail"
                        >
                          {request.requestId || request.vendorNumber}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">
                            {request.type === 'VENDOR' ? request.vendorName : (request.materialName || request.partName)}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {request.type === 'MATERIAL' 
                              ? request.materialNumber 
                              : request.type === 'VENDOR'
                              ? request.vendorNumber
                              : request.description?.substring(0, 50)}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{request.submittedBy || 'Unknown'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                          <CheckCircle size={12} /> {request.updatedAt ? new Date(request.updatedAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center">
                          <button
                            onClick={() => handleView(request)}
                            className="p-2 border-[1.5px] border-[#d97706] text-[#d97706] rounded-md hover:bg-[#d97706]/10 transition"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            );
          })()}
        </div>
      </div>

      {/* Detail Modal */}
      <CompletedDetailModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        request={selectedRequest}
      />

      {/* Audit Trail Modal */}
      <AuditTrailModal 
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        requestId={auditRequestId}
        requestTitle={auditRequestTitle}
        requestSubtitle={auditRequestSubtitle}
      />
    </div>
  )
}
