import React, { useState, useEffect } from 'react'
import { bomAPI } from '../../utils/bomAPI'
import { Plus, Pencil, X } from 'lucide-react'

// Reusable Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  )
}

export default function MaterialInformation({ formData, onInputChange }) {
  const [parts, setParts] = useState([])
  const [usages, setUsages] = useState([])
  const [materials, setMaterials] = useState([])
  const [materialsSearch, setMaterialsSearch] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [showMaterialDropdown, setShowMaterialDropdown] = useState(false)

  // Modal States
  const [isPartModalOpen, setIsPartModalOpen] = useState(false)
  const [isUsageModalOpen, setIsUsageModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null) // { type: 'part' | 'usage', id: number }
  const [modalFormData, setModalFormData] = useState({ 
    code: '', 
    name: '', 
    description: '' 
  })
  const [isSaving, setIsSaving] = useState(false)

  const loadDropdownData = async () => {
    setLoading(true)
    try {
      const [partsRes, usagesRes, materialsRes] = await Promise.all([
        bomAPI.getParts(),
        bomAPI.getUsages(),
        bomAPI.getMaterials()
      ])
      
      setParts(partsRes.data || [])
      setUsages(usagesRes.data || [])
      setMaterials(materialsRes.data || [])
      setMaterialsSearch(materialsRes.data || [])
    } catch (error) {
      console.error('Error loading dropdown data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDropdownData()
  }, [])

  const handleMaterialSearch = async (query) => {
    setSearchQuery(query)
    if (query.length > 0) {
      try {
        const result = await bomAPI.searchMaterials(query)
        setMaterialsSearch(result.data || [])
      } catch (error) {
        console.error('Error searching materials:', error)
      }
    } else {
      setMaterialsSearch(materials)
    }
  }

  // Part CRUD handlers
  const openPartModal = (part = null) => {
    if (part) {
      setEditingItem({ type: 'part', id: part.id })
      setModalFormData({ 
        code: part.partNumber, 
        name: part.partName, 
        description: part.description || '' 
      })
    } else {
      setEditingItem(null)
      setModalFormData({ code: '', name: '', description: '' })
    }
    setIsPartModalOpen(true)
  }

  const handleSavePart = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const payload = {
        partNumber: modalFormData.code,
        partName: modalFormData.name,
        description: modalFormData.description
      }
      let result
      if (editingItem) {
        result = await bomAPI.updatePart(editingItem.id, payload)
      } else {
        result = await bomAPI.createPart(payload)
      }
      
      if (result.success) {
        await loadDropdownData()
        onInputChange('partId', result.data.id)
        onInputChange('partName', result.data.partName)
        setIsPartModalOpen(false)
      }
    } catch (error) {
      alert('Error saving part: ' + error.message)
    } finally {
      setIsSaving(false)
    }
  }

  // Usage CRUD handlers
  const openUsageModal = (usage = null) => {
    if (usage) {
      setEditingItem({ type: 'usage', id: usage.id })
      setModalFormData({ 
        code: usage.usageCode, 
        name: usage.usageName, 
        description: usage.description || '' 
      })
    } else {
      setEditingItem(null)
      setModalFormData({ code: '', name: '', description: '' })
    }
    setIsUsageModalOpen(true)
  }

  const handleSaveUsage = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const payload = {
        usageCode: modalFormData.code,
        usageName: modalFormData.name,
        description: modalFormData.description
      }
      let result
      if (editingItem) {
        result = await bomAPI.updateUsage(editingItem.id, payload)
      } else {
        result = await bomAPI.createUsage(payload)
      }
      
      if (result.success) {
        await loadDropdownData()
        onInputChange('usageId', result.data.id)
        onInputChange('usageName', result.data.usageName)
        setIsUsageModalOpen(false)
      }
    } catch (error) {
      alert('Error saving usage: ' + error.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Material Information</h2>
      
      <div className="grid grid-cols-2 gap-6">
        {/* Part Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Part *</label>
          <div className="flex gap-2">
            <select
              value={formData.partId || ''}
              onChange={(e) => {
                const selectedPart = parts.find(p => p.id == e.target.value)
                onInputChange('partId', e.target.value)
                if (selectedPart) {
                  onInputChange('partName', selectedPart.partName)
                }
              }}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              disabled={loading}
            >
              <option value="">Select part</option>
              {parts.map(part => (
                <option key={part.id} value={part.id}>
                  {part.partName} ({part.partNumber})
                </option>
              ))}
            </select>
            <button
              onClick={() => openPartModal()}
              type="button"
              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-200"
              title="Add New Part"
            >
              <Plus size={20} />
            </button>
            {formData.partId && (
              <button
                onClick={() => openPartModal(parts.find(p => p.id == formData.partId))}
                type="button"
                className="p-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
                title="Edit Selected Part"
              >
                <Pencil size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Usage Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Usage *</label>
          <div className="flex gap-2">
            <select
              value={formData.usageId || ''}
              onChange={(e) => {
                const selectedUsage = usages.find(u => u.id == e.target.value)
                onInputChange('usageId', e.target.value)
                if (selectedUsage) {
                  onInputChange('usageName', selectedUsage.usageName)
                }
              }}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              disabled={loading}
            >
              <option value="">Select usage</option>
              {usages.map(usage => (
                <option key={usage.id} value={usage.id}>
                  {usage.usageName} ({usage.usageCode})
                </option>
              ))}
            </select>
            <button
              onClick={() => openUsageModal()}
              type="button"
              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-200"
              title="Add New Usage"
            >
              <Plus size={20} />
            </button>
            {formData.usageId && (
              <button
                onClick={() => openUsageModal(usages.find(u => u.id == formData.usageId))}
                type="button"
                className="p-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
                title="Edit Selected Usage"
              >
                <Pencil size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Material Search */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Material *</label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleMaterialSearch(e.target.value)}
              onFocus={() => setShowMaterialDropdown(true)}
              onBlur={() => setTimeout(() => setShowMaterialDropdown(false), 200)}
              placeholder="Search material number or name... (click to see all)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            {showMaterialDropdown && materialsSearch.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 border border-gray-300 rounded-lg bg-white shadow-lg z-20 max-h-48 overflow-y-auto">
                {materialsSearch.map(material => (
                  <div
                    key={material.id}
                    onClick={() => {
                      onInputChange('materialId', material.id)
                      onInputChange('materialName', material.materialName)
                      setSearchQuery('')
                      setShowMaterialDropdown(false)
                      setMaterialsSearch(materials)
                    }}
                    className="px-4 py-3 hover:bg-red-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <div className="font-semibold text-sm text-gray-900">{material.materialName}</div>
                    <div className="text-xs text-gray-500">Code: {material.materialCode}</div>
                  </div>
                ))}
              </div>
            )}
            {showMaterialDropdown && materialsSearch.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 border border-gray-300 rounded-lg bg-white shadow-lg z-20 p-4 text-center text-gray-500 text-sm">
                No materials found
              </div>
            )}
          </div>
          {formData.materialName && (
            <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-lg text-sm flex justify-between items-center">
              <span>Selected: <strong>{formData.materialName}</strong></span>
              <button 
                type="button"
                onClick={() => {
                  onInputChange('materialId', '')
                  onInputChange('materialName', '')
                  setSearchQuery('')
                }}
                className="text-red-500 hover:text-red-700 font-medium"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Part Modal */}
      <Modal 
        isOpen={isPartModalOpen} 
        onClose={() => setIsPartModalOpen(false)} 
        title={editingItem ? 'Edit Part' : 'Add New Part'}
      >
        <form onSubmit={handleSavePart} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Part Number *</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              value={modalFormData.code}
              onChange={(e) => setModalFormData({ ...modalFormData, code: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Part Name *</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              value={modalFormData.name}
              onChange={(e) => setModalFormData({ ...modalFormData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              rows="3"
              value={modalFormData.description}
              onChange={(e) => setModalFormData({ ...modalFormData, description: e.target.value })}
            ></textarea>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={() => setIsPartModalOpen(false)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Part'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Usage Modal */}
      <Modal 
        isOpen={isUsageModalOpen} 
        onClose={() => setIsUsageModalOpen(false)} 
        title={editingItem ? 'Edit Usage' : 'Add New Usage'}
      >
        <form onSubmit={handleSaveUsage} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Usage Code *</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              value={modalFormData.code}
              onChange={(e) => setModalFormData({ ...modalFormData, code: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Usage Name *</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              value={modalFormData.name}
              onChange={(e) => setModalFormData({ ...modalFormData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              rows="3"
              value={modalFormData.description}
              onChange={(e) => setModalFormData({ ...modalFormData, description: e.target.value })}
            ></textarea>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={() => setIsUsageModalOpen(false)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Usage'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
