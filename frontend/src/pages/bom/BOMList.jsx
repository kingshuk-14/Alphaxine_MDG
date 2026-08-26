import React, { useState, useEffect } from 'react'
import { bomAPI } from '../../utils/bomAPI'
import { bomUploadAPI } from '../../utils/bomUploadAPI'
import { Eye, Package, X, Search, Filter, FileText, Download } from 'lucide-react'

// Modal Component for checking details on the list
const BOMDetailModal = ({ isOpen, onClose, bom }) => {
  if (!isOpen || !bom) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Master BOM Record: {bom.requestId}</h3>
            <p className="text-sm text-gray-500">{bom.description}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <label className="text-xs text-gray-500 block mb-1">Part Name</label>
              <p className="text-base font-bold text-gray-800">{bom.partName || 'N/A'}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
              <label className="text-xs text-gray-500 block mb-1">Material Details</label>
              <p className="text-base font-bold text-gray-800">{bom.materialName || 'N/A'}</p>
            </div>
          </div>

          <section>
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
              <Package size={16} className="text-gray-400" />
              BOM Structure / Components
            </h4>
            <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-bold">
                  <tr>
                    <th className="px-6 py-3">Component #</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Qty</th>
                    <th className="px-6 py-3">UOM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bom.components && bom.components.length > 0 ? (
                    bom.components.map((c, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">{c.componentNumber}</td>
                        <td className="px-6 py-4 text-gray-600 font-medium">{c.description}</td>
                        <td className="px-6 py-4 font-bold text-gray-800">{c.quantity}</td>
                        <td className="px-6 py-4 text-gray-400 font-bold uppercase">{c.unitOfMeasure}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-gray-400 italic">No standard components defined for this master BOM</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {bom.dynamicItems && bom.dynamicItems.length > 0 && (
            <section className="mt-8">
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                <Package size={16} className="text-gray-400" />
                Custom / Uploaded Items
              </h4>
              <div className="border border-gray-200 rounded-lg overflow-x-auto shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-bold">
                    <tr>
                      {Object.keys(bom.dynamicItems[0]).filter(k => k !== '_id').map(key => (
                        <th key={key} className="px-6 py-3">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {bom.dynamicItems.map((item, index) => (
                      <tr key={item._id || index} className="hover:bg-gray-50 transition-colors">
                        {Object.entries(item).filter(([k]) => k !== '_id').map(([key, value]) => (
                          <td key={key} className="px-6 py-4 text-gray-800 font-medium whitespace-nowrap">
                            {value === true ? 'Yes' : value === false ? 'No' : value || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
        
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-bold transition-all shadow-md active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BOMList() {
  const [boms, setBoms] = useState([])
  const [approvedUploads, setApprovedUploads] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBom, setSelectedBom] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showUploads, setShowUploads] = useState(false)

  useEffect(() => {
    const fetchBoms = async () => {
      try {
        setLoading(true)
        const res = await bomAPI.getApprovedBoms()
        if (res.success) {
          setBoms(res.data)
        }
        
        // Fetch approved BOM uploads - wrapped in try/catch to handle DB init issues
        try {
          const uploadRes = await bomUploadAPI.getUploadRequestsByStatus('APPROVED')
          if (uploadRes.success && uploadRes.data && Array.isArray(uploadRes.data)) {
            // Get details for each upload to include files
            const uploadsWithFiles = await Promise.all(
              uploadRes.data.map(async (upload) => {
                try {
                  const details = await bomUploadAPI.getUploadRequestDetails(upload.id)
                  return details.success ? details.data : upload
                } catch (err) {
                  return upload
                }
              })
            )
            setApprovedUploads(uploadsWithFiles)
          }
        } catch (err) {
          // Silently fail - BOM uploads table may not be initialized yet
          console.warn('BOM uploads not available yet:', err.message)
          setApprovedUploads([])
        }
      } catch (err) {
        console.error('Failed to load BOMs:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchBoms()
  }, [])

  const filteredBoms = boms.filter(b => 
    b.partName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.requestId?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const openViewModal = (bom) => {
    setSelectedBom(bom)
    setIsModalOpen(true)
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Master BOM List</h1>
          <p className="text-gray-500 font-medium">View and manage all <span className="text-green-600 font-bold underline decoration-green-200">APPROVED</span> active Bill of Materials</p>
        </div>
        
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by Part or ID..."
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none w-64 shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="p-2 border border-gray-200 rounded-xl bg-white text-gray-500 hover:bg-gray-50 shadow-sm">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">BOM ID</th>
                <th className="px-6 py-4">Part Name</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Components</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mb-4"></div>
                      <p className="font-bold">Syncing Master Records...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredBoms.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">No master BOM records found matching your search</td>
                </tr>
              ) : (
                filteredBoms.map((bom) => (
                  <tr key={bom.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-5">
                      <span className="text-sm font-bold text-red-600 bg-red-50 px-3 py-1 rounded-md">
                        {bom.requestId}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm font-semibold text-gray-800">{bom.partName || 'Unknown Part'}</div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-sm text-gray-600 max-w-xs truncate">{bom.description || 'No description available'}</div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-sm font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-md">
                        {bom.components?.length || 0} components
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-md flex items-center gap-1 w-fit">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                        ACTIVE
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => openViewModal(bom)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100 flex items-center gap-1.5"
                        title="View Full Specs"
                      >
                        <Eye size={16} />
                        <span className="text-xs font-bold text-blue-600">VIEW</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approved Uploads Section */}
      {approvedUploads.length > 0 && (
        <div className="mt-8">
          <button
            onClick={() => setShowUploads(!showUploads)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <FileText size={20} className="text-green-600" />
              <div className="text-left">
                <h2 className="text-lg font-bold text-green-900">Approved BOM Uploads</h2>
                <p className="text-sm text-green-700">{approvedUploads.length} approved upload request(s)</p>
              </div>
            </div>
            <span className={`text-green-600 font-bold transition-transform ${showUploads ? 'rotate-180' : ''}`}>▼</span>
          </button>

          {showUploads && (
            <div className="mt-4 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200">
                    <tr className="text-green-700 text-xs font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">Request ID</th>
                      <th className="px-6 py-4">Description</th>
                      <th className="px-6 py-4">Files</th>
                      <th className="px-6 py-4">Requested By</th>
                      <th className="px-6 py-4">Approved Date</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {approvedUploads.map((upload) => (
                      <tr key={upload.id} className="hover:bg-green-50 transition-colors">
                        <td className="px-6 py-5">
                          <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-md">
                            {upload.requestId}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm font-medium text-gray-800">{upload.description || 'No description'}</div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-sm font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-md flex items-center gap-1 w-fit">
                            <FileText size={14} className="text-gray-600" />
                            {upload.files?.length || upload.fileCount || 0} files
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm text-gray-600">{upload.requestedBy || 'System'}</div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="text-sm text-gray-600">
                            {upload.updatedAt ? new Date(upload.updatedAt).toLocaleDateString() : 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex gap-2">
                            {upload.files && upload.files.length > 0 && (
                              <a
                                href={upload.files[0].redmineUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100 flex items-center gap-1.5"
                                title="Download Files"
                              >
                                <Download size={16} />
                                <span className="text-xs font-bold text-blue-600">VIEW</span>
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <BOMDetailModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        bom={selectedBom} 
      />
    </div>
  )
}
