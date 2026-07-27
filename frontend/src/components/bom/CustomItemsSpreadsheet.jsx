import React, { useState } from 'react'
import { Plus, X, Trash2, Edit2, Check } from 'lucide-react'

export default function CustomItemsSpreadsheet({ formData, addDynamicItem, removeDynamicItem, updateDynamicItemField, removeDynamicItemField, customColumns, setCustomColumns, onInputChange }) {
  const [newColumnName, setNewColumnName] = useState('')
  const [isAddingColumn, setIsAddingColumn] = useState(false)
  const [editingColumnIndex, setEditingColumnIndex] = useState(null)
  const [editingColumnName, setEditingColumnName] = useState('')

  const columns = customColumns || ['Component Number', 'Description', 'Quantity', 'Unit of Measure']

  const handleAddColumn = () => {
    if (newColumnName.trim() && !columns.includes(newColumnName.trim())) {
      setCustomColumns([...columns, newColumnName.trim()])
      setNewColumnName('')
      setIsAddingColumn(false)
    }
  }

  const handleRemoveColumn = (colName) => {
    const newCols = columns.filter(c => c !== colName)
    setCustomColumns(newCols)
    // Remove field from all items
    formData.dynamicItems?.forEach(item => {
      if (item[colName] !== undefined) {
        removeDynamicItemField(item._id, colName)
      }
    })
  }

  const handleSaveColumnEdit = (oldName) => {
    if (editingColumnName.trim() && editingColumnName.trim() !== oldName && !columns.includes(editingColumnName.trim())) {
      const newName = editingColumnName.trim()
      const newCols = columns.map(c => c === oldName ? newName : c)
      setCustomColumns(newCols)
      
      // Update field keys in all items
      formData.dynamicItems?.forEach(item => {
        if (item[oldName] !== undefined) {
          updateDynamicItemField(item._id, newName, item[oldName])
          removeDynamicItemField(item._id, oldName)
        }
      })
    }
    setEditingColumnIndex(null)
  }

  const handleAddRow = () => {
    const newItem = {}
    columns.forEach(col => newItem[col] = '')
    addDynamicItem(newItem)
  }

  return (
    <div className="space-y-6">
      {/* Change Explanation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Change Explanation</h2>
        <textarea
          value={formData.changeExplanation || ''}
          onChange={(e) => onInputChange('changeExplanation', e.target.value)}
          placeholder="Please provide a detailed explanation for this change request..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32 text-sm"
        />
      </div>

      {/* Custom Spreadsheet */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Custom Items Spreadsheet</h2>
          <div className="flex gap-3">
            {!isAddingColumn ? (
              <button
                onClick={() => setIsAddingColumn(true)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm flex items-center gap-2"
              >
                <Plus size={16} />
                Add Column
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  placeholder="Column Name"
                  className="px-3 py-1.5 border border-gray-300 rounded text-sm w-40"
                  autoFocus
                />
                <button onClick={handleAddColumn} className="p-1.5 bg-green-50 text-green-600 rounded hover:bg-green-100">
                  <Check size={16} />
                </button>
                <button onClick={() => setIsAddingColumn(false)} className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100">
                  <X size={16} />
                </button>
              </div>
            )}
            <button
              onClick={handleAddRow}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm flex items-center gap-2"
            >
              <Plus size={16} />
              Add Row
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 border-b border-r w-12 text-center">#</th>
                {columns.map((col, index) => (
                  <th key={col} className="px-4 py-3 border-b border-r relative group whitespace-nowrap min-w-[150px]">
                    {editingColumnIndex === index ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editingColumnName}
                          onChange={(e) => setEditingColumnName(e.target.value)}
                          className="px-2 py-1 border rounded text-xs w-full font-normal uppercase"
                          autoFocus
                        />
                        <button onClick={() => handleSaveColumnEdit(col)} className="text-green-600"><Check size={14}/></button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span>{col}</span>
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                          <button onClick={() => { setEditingColumnIndex(index); setEditingColumnName(col); }} className="text-gray-400 hover:text-blue-600">
                            <Edit2 size={12} />
                          </button>
                          <button onClick={() => handleRemoveColumn(col)} className="text-gray-400 hover:text-red-600">
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </th>
                ))}
                <th className="px-4 py-3 border-b w-16 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {formData.dynamicItems?.length > 0 ? (
                formData.dynamicItems.map((item, rowIndex) => (
                  <tr key={item._id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-4 py-3 border-r text-center text-gray-500 font-medium">
                      {rowIndex + 1}
                    </td>
                    {columns.map(col => (
                      <td key={col} className="p-0 border-r">
                        <input
                          type="text"
                          value={item[col] || ''}
                          onChange={(e) => updateDynamicItemField(item._id, col, e.target.value)}
                          placeholder={`Enter ${col.toLowerCase()}...`}
                          className="w-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 bg-transparent"
                        />
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => removeDynamicItem(item._id)}
                        className="text-gray-400 hover:text-red-600 p-1 rounded transition-colors"
                        title="Remove Row"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length + 2} className="px-6 py-8 text-center text-gray-500 bg-gray-50">
                    No items added. Click "Add Row" to start entering data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
