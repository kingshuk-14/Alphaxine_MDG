import React, { useState } from 'react';
import useMaterialStore from '../../store/useMaterialStore';

const MaterialDescription = ({ onNext, onBack }) => {
  const { formData, setFormData } = useMaterialStore();
  const [error, setError] = useState('');

  const handleNext = () => {
    if (!formData.reasonForChange.trim()) {
      setError('Reason for Change is required');
      return;
    }
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
        <div className="flex items-start gap-3">
          <div className="text-2xl">📝</div>
          <div>
            <h3 className="font-semibold text-purple-900">Change Details</h3>
            <p className="text-sm text-purple-700 mt-1">Explain why this material record is needed</p>
          </div>
        </div>
      </div>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div>}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Reason for Change <span className="text-red-600">*</span>
        </label>
        <textarea
          placeholder="Describe the reason for creating this material record..."
          value={formData.reasonForChange}
          onChange={(e) => setFormData('reasonForChange', e.target.value)}
          rows={5}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      <div className="flex gap-4">
        <button
          onClick={onBack}
          className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition"
        >
          Continue to Review
        </button>
      </div>
    </div>
  );
};

export default MaterialDescription;
