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
          <label className="block text-sm font-medium text-gray-700 mb-2">Description<span className="text-red-500 ml-1">*</span></label>
          <textarea
            value={formData.description || ''}
            onChange={(e) => onInputChange('description', e.target.value)}
            placeholder="Enter description"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Type<span className="text-red-500 ml-1">*</span></label>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Priority<span className="text-red-500 ml-1">*</span></label>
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
          <h2 className="text-xl font-semibold text-blue-900 mb-1">BOM Template (Optional)</h2>
          <p className="text-sm text-blue-700">Select a template to build your BOM items.</p>
        </div>
      </div>
      
      <div className="mb-6">
        <label className="block text-sm font-bold text-blue-900 mb-2">Select Template</label>
        {isLoadingTemplates ? (
          <div className="flex items-center gap-2 text-blue-600">
            <Loader2 size={18} className="animate-spin" /> Loading templates...
          </div>
        ) : (
          <select
            value={templateId || ''}
            onChange={(e) => onInputChange('templateId', e.target.value ? Number(e.target.value) : '')}
            className="w-full max-w-md px-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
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
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wide">Template Items</h3>
              <p className="text-xs text-blue-700">Add multiple items based on this template</p>
            </div>
            <button
              type="button"
              onClick={() => useBOMStore.getState().addDynamicItem({})}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm"
            >
              + Add Item
            </button>
          </div>

          <div className="overflow-x-auto border border-blue-200 rounded-lg shadow-sm">
            <table className="min-w-full divide-y divide-blue-200 bg-white text-sm">
              <thead className="bg-blue-50">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-blue-900 border-r border-blue-200 w-12 text-center">#</th>
                  {selectedTemplateSchema.fields.map(field => (
                    <th key={field.id} scope="col" className="px-4 py-3 text-left font-semibold text-blue-900 border-r border-blue-200 min-w-[150px]">
                      {field.fieldName} {field.isRequired && <span className="text-red-500">*</span>}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-3 text-center font-semibold text-blue-900 w-16">Act</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {(!formData.dynamicItems || formData.dynamicItems.length === 0) ? (
                  <tr>
                    <td colSpan={selectedTemplateSchema.fields.length + 2} className="px-4 py-8 text-center text-gray-500 italic">
                      No items added yet. Click "+ Add Item" to start.
                    </td>
                  </tr>
                ) : (
                  formData.dynamicItems.map((item, index) => (
                    <tr key={item._id} className="hover:bg-blue-50/50 transition-colors">
                      <td className="px-4 py-2 border-r border-gray-200 text-center text-gray-400 font-medium bg-gray-50/50">
                        {index + 1}
                      </td>
                      {selectedTemplateSchema.fields.map(field => (
                        <td key={field.id} className="px-2 py-2 border-r border-gray-200 align-top">
                          {field.dataType === 'BOOLEAN' ? (
                            <select
                              value={item[field.fieldName] !== undefined ? String(item[field.fieldName]) : ''}
                              onChange={(e) => useBOMStore.getState().updateDynamicItemField(item._id, field.fieldName, e.target.value === 'true' ? true : e.target.value === 'false' ? false : '')}
                              className="w-full px-2 py-1.5 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-transparent transition-all"
                              required={field.isRequired}
                            >
                              <option value="">--</option>
                              <option value="true">Yes</option>
                              <option value="false">No</option>
                            </select>
                          ) : field.dataType === 'DATE' ? (
                            <input
                              type="date"
                              value={item[field.fieldName] || ''}
                              onChange={(e) => useBOMStore.getState().updateDynamicItemField(item._id, field.fieldName, e.target.value)}
                              className="w-full px-2 py-1.5 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-transparent transition-all"
                              required={field.isRequired}
                            />
                          ) : field.dataType === 'INTEGER' || field.dataType === 'DECIMAL' ? (
                            <input
                              type="number"
                              step={field.dataType === 'DECIMAL' ? 'any' : '1'}
                              value={item[field.fieldName] || ''}
                              onChange={(e) => useBOMStore.getState().updateDynamicItemField(item._id, field.fieldName, e.target.value ? Number(e.target.value) : '')}
                              className="w-full px-2 py-1.5 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-transparent transition-all"
                              required={field.isRequired}
                            />
                          ) : (
                            <input
                              type="text"
                              value={item[field.fieldName] || ''}
                              onChange={(e) => useBOMStore.getState().updateDynamicItemField(item._id, field.fieldName, e.target.value)}
                              className="w-full px-2 py-1.5 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-transparent transition-all"
                              required={field.isRequired}
                            />
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-2 text-center align-middle">
                        <button
                          type="button"
                          onClick={() => useBOMStore.getState().removeDynamicItem(item._id)}
                          className="text-gray-400 hover:text-red-600 p-1.5 rounded hover:bg-red-50 transition-colors"
                          title="Remove Row"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
    </div>
  )
}
