import React, { useState, useEffect } from 'react'
import { bomAPI } from '../../utils/bomAPI'
import { Eye, Package, Info, Search, Filter } from 'lucide-react'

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
            <Info size={20} className="text-blue-500" />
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
        </div>
        
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-bold transition-all shadow-md active:scale-95"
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
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBom, setSelectedBom] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    const fetchBoms = async () => {
      try {
        setLoading(true)
        const res = await bomAPI.getApprovedBoms()
        if (res.success) {
          setBoms(res.data)
        }
      } catch (err) {
        console.error('Failed to load approved BOMs')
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-400">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mb-4"></div>
            <p className="font-bold">Syncing Master Records...</p>
          </div>
        ) : filteredBoms.length === 0 ? (
          <div className="col-span-full py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-center flex flex-col items-center justify-center">
            <Package size={48} className="text-gray-200 mb-4" />
            <p className="text-gray-400 font-bold">No master BOM records found matching your search</p>
          </div>
        ) : (
          filteredBoms.map((bom) => (
            <div 
              key={bom.id} 
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 p-6 group cursor-pointer border-t-4 border-t-red-600"
              onClick={() => openViewModal(bom)}
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-black text-red-600 uppercase tracking-widest px-2 py-1 bg-red-50 rounded-md">
                  {bom.requestId}
                </span>
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                  ACTIVE
                </span>
              </div>
              
              <h3 className="text-lg font-extrabold text-gray-800 mb-1 group-hover:text-red-600 transition-colors uppercase truncate">
                {bom.partName || 'Unknown Part'}
              </h3>
              <p className="text-sm text-gray-500 font-medium mb-6 line-clamp-2">
                {bom.description || 'No description available for this master record.'}
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-6 h-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[8px] font-bold text-gray-400">
                      U{i}
                    </div>
                  ))}
                  <div className="w-6 h-6 rounded-full bg-gray-50 border-2 border-white flex items-center justify-center text-[8px] font-bold text-gray-400">
                    +{bom.components?.length || 0}
                  </div>
                </div>
                
                <button className="flex items-center gap-1.5 text-blue-600 text-xs font-black uppercase tracking-wider group-hover:gap-2 transition-all">
                  Full Specs <Eye size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <BOMDetailModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        bom={selectedBom} 
      />
    </div>
  )
}
