import React, { useState } from 'react'

export default function ComponentsSection({ components, onAddComponent, onRemoveComponent, onUpdateComponent }) {
  const [isAdding, setIsAdding] = useState(false)
  const [newComponent, setNewComponent] = useState({
    componentNumber: '',
    description: '',
    quantity: '',
    unitOfMeasure: ''
  })

  const handleAddComponent = () => {
    if (newComponent.componentNumber && newComponent.description && newComponent.quantity) {
      onAddComponent(newComponent)
      setNewComponent({
        componentNumber: '',
        description: '',
        quantity: '',
        unitOfMeasure: ''
      })
      setIsAdding(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Components / Items</h2>
        <div className="space-x-2">
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            + Add Component
          </button>
          <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 text-sm">
            + Import Components
          </button>
        </div>
      </div>

      {isAdding && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <div className="grid grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Component number"
              value={newComponent.componentNumber}
              onChange={(e) => setNewComponent({ ...newComponent, componentNumber: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Description"
              value={newComponent.description}
              onChange={(e) => setNewComponent({ ...newComponent, description: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Quantity"
              value={newComponent.quantity}
              onChange={(e) => setNewComponent({ ...newComponent, quantity: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={newComponent.unitOfMeasure}
              onChange={(e) => setNewComponent({ ...newComponent, unitOfMeasure: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select unit</option>
              <option value="EA">EA</option>
              <option value="KG">KG</option>
              <option value="L">L</option>
              <option value="M">M</option>
            </select>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleAddComponent}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm"
            >
              Add Component
            </button>
            <button
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {components.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-300 bg-gray-50">
                <th className="px-4 py-3 text-left font-semibold">Component</th>
                <th className="px-4 py-3 text-left font-semibold">Description</th>
                <th className="px-4 py-3 text-left font-semibold">Quantity</th>
                <th className="px-4 py-3 text-left font-semibold">Unit of Measure</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {components.map(comp => (
                <tr key={comp.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-4 py-3">{comp.componentNumber}</td>
                  <td className="px-4 py-3">{comp.description}</td>
                  <td className="px-4 py-3">{comp.quantity}</td>
                  <td className="px-4 py-3">{comp.unitOfMeasure}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => onRemoveComponent(comp.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          No components added yet. Click "Add Component" to get started.
        </div>
      )}
    </div>
  )
}
