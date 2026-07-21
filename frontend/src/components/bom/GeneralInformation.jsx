import React, { useState, useEffect } from 'react'
import { templateAPI } from '../../utils/templateAPI'
import { useBOMStore } from '../../store/useBOMStore'
import { Loader2 } from 'lucide-react'

export default function GeneralInformation({ formData, onInputChange }) {
  const setDynamicDataField = useBOMStore(state => state.setDynamicDataField)
  const dynamicData = formData.dynamicData || {}
  const templateId = formData.templateId

  const [activeTemplates, setActiveTemplates] = useState([])
  const [selectedTemplateSchema, setSelectedTemplateSchema] = useState(null)
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true)

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await templateAPI.getActiveTemplates()
        setActiveTemplates(res.data || [])
      } catch (err) {
        console.error("Failed to load templates", err)
      } finally {
        setIsLoadingTemplates(false)
      }
    }
    fetchTemplates()
  }, [])

  useEffect(() => {
    const loadTemplateSchema = async () => {
      if (templateId) {
        try {
          const res = await templateAPI.getTemplateById(templateId)
          if (res.data) setSelectedTemplateSchema(res.data)
        } catch (err) {
          console.error("Failed to load schema", err)
        }
      } else {
        setSelectedTemplateSchema(null)
      }
    }
    loadTemplateSchema()
  }, [templateId])

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">General Information</h2>
        
        <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <textarea
            value={formData.description || ''}
            onChange={(e) => onInputChange('description', e.target.value)}
            placeholder="Enter description"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
          <select
            value={formData.type || ''}
            onChange={(e) => onInputChange('type', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select type</option>
            <option value="BOM Change Request">BOM Change Request</option>
            <option value="Minor Change">Minor Change</option>
            <option value="Major Change">Major Change</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
          <input
            type="date"
            value={formData.dueDate || ''}
            onChange={(e) => onInputChange('dueDate', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
          <select
            value={formData.priority || ''}
            onChange={(e) => onInputChange('priority', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
          <textarea
            value={formData.reason || ''}
            onChange={(e) => onInputChange('reason', e.target.value)}
            placeholder="Enter reason for change"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="2"
          />
        </div>
      </div>
    </div>

    {/* TEMPLATE SELECTION AND DYNAMIC FIELDS */}
    <div className="bg-blue-50 border border-blue-100 rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-xl font-semibold text-blue-900 mb-1">BOM Template (Required)</h2>
          <p className="text-sm text-blue-700">Select a template to load the required dynamic fields for this BOM type.</p>
        </div>
      </div>
      
      <div className="mb-6">
        <label className="block text-sm font-bold text-blue-900 mb-2">Select Template *</label>
        {isLoadingTemplates ? (
          <div className="flex items-center gap-2 text-blue-600">
            <Loader2 size={18} className="animate-spin" /> Loading templates...
          </div>
        ) : (
          <select
            value={templateId || ''}
            onChange={(e) => onInputChange('templateId', e.target.value ? Number(e.target.value) : '')}
            className="w-full max-w-md px-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            required
          >
            <option value="">-- Choose a template --</option>
            {activeTemplates.map(t => (
              <option key={t.id} value={t.id}>{t.templateName}</option>
            ))}
          </select>
        )}
      </div>

      {selectedTemplateSchema && selectedTemplateSchema.fields && selectedTemplateSchema.fields.length > 0 && (
        <div className="border-t border-blue-200 pt-6 mt-2">
          <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wide mb-4">Template Fields</h3>
          <div className="grid grid-cols-2 gap-6 bg-white p-5 rounded-lg border border-blue-100 shadow-sm">
            {selectedTemplateSchema.fields.map(field => (
              <div key={field.id} className={field.dataType === 'STRING' ? 'col-span-2' : ''}>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  {field.fieldName}
                  {field.isRequired && <span className="text-red-500">*</span>}
                </label>
                
                {field.dataType === 'BOOLEAN' ? (
                  <select
                    value={dynamicData[field.fieldName] !== undefined ? String(dynamicData[field.fieldName]) : ''}
                    onChange={(e) => setDynamicDataField(field.fieldName, e.target.value === 'true' ? true : e.target.value === 'false' ? false : '')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required={field.isRequired}
                  >
                    <option value="">Select Option</option>
                    <option value="true">Yes / True</option>
                    <option value="false">No / False</option>
                  </select>
                ) : field.dataType === 'DATE' ? (
                  <input
                    type="date"
                    value={dynamicData[field.fieldName] || ''}
                    onChange={(e) => setDynamicDataField(field.fieldName, e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required={field.isRequired}
                  />
                ) : field.dataType === 'INTEGER' || field.dataType === 'DECIMAL' ? (
                  <input
                    type="number"
                    step={field.dataType === 'DECIMAL' ? 'any' : '1'}
                    value={dynamicData[field.fieldName] || ''}
                    onChange={(e) => setDynamicDataField(field.fieldName, e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required={field.isRequired}
                  />
                ) : (
                  <input
                    type="text"
                    value={dynamicData[field.fieldName] || ''}
                    onChange={(e) => setDynamicDataField(field.fieldName, e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required={field.isRequired}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CUSTOM FIELDS SECTION */}
      {selectedTemplateSchema && (
        <CustomFieldsSection 
          dynamicData={dynamicData} 
          schemaFields={selectedTemplateSchema.fields || []}
        />
      )}
    </div>
    </div>
  )
}

function CustomFieldsSection({ dynamicData, schemaFields }) {
  const setDynamicDataField = useBOMStore(state => state.setDynamicDataField)
  const removeDynamicDataField = useBOMStore(state => state.removeDynamicDataField)
  
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  
  // Find fields that are in dynamicData but NOT in the schema
  const templateFieldNames = schemaFields.map(f => f.fieldName)
  const customFields = Object.keys(dynamicData).filter(key => !templateFieldNames.includes(key))

  const handleAddCustomField = () => {
    if (!newKey.trim()) return
    setDynamicDataField(newKey.trim(), newValue)
    setNewKey('')
    setNewValue('')
  }

  return (
    <div className="border-t border-blue-200 pt-6 mt-6">
      <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wide mb-4">Custom Fields</h3>
      <p className="text-xs text-blue-700 mb-4">Add one-off fields that apply specifically to this upload record.</p>
      
      <div className="bg-white p-5 rounded-lg border border-blue-100 shadow-sm space-y-4">
        {/* Render existing custom fields */}
        {customFields.length > 0 ? (
          <div className="space-y-3 mb-6">
            {customFields.map(key => (
              <div key={key} className="flex items-center gap-3 bg-gray-50 p-3 rounded border border-gray-200">
                <div className="flex-1">
                  <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Field Name</span>
                  <div className="font-medium text-gray-900">{key}</div>
                </div>
                <div className="flex-1">
                  <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Value</span>
                  <input
                    type="text"
                    value={dynamicData[key] || ''}
                    onChange={(e) => setDynamicDataField(key, e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>
                <button
                  onClick={() => removeDynamicDataField(key)}
                  className="mt-5 p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                  title="Remove Custom Field"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-gray-400 italic mb-4">No custom fields added yet.</div>
        )}

        {/* Add new custom field */}
        <div className="flex items-end gap-3 pt-4 border-t border-gray-100">
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-700 mb-1">New Field Name</label>
            <input
              type="text"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="e.g. Supplier Notes"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-700 mb-1">Value</label>
            <input
              type="text"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="Value"
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddCustomField() }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleAddCustomField}
            disabled={!newKey.trim()}
            className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Add Field
          </button>
        </div>
      </div>
    </div>
  )
}
