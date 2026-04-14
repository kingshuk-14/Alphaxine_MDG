import React from 'react'

export default function ChangeExplanation({ formData, onInputChange }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Reason for Change</h2>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Explanation</label>
        <textarea
          value={formData.changeExplanation || ''}
          onChange={(e) => onInputChange('changeExplanation', e.target.value)}
          placeholder="Please provide a detailed explanation for this BOM change request..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows="4"
        />
      </div>
    </div>
  )
}
