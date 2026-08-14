import React, { useState, useEffect } from 'react';
import useMaterialStore from '../../store/useMaterialStore';
import { materialAPI } from '../../utils/materialAPI';
import { Package } from 'lucide-react';

const MaterialDetails = ({ onNext }) => {
  const { formData, setFormData } = useMaterialStore();
  const [materialTypes, setMaterialTypes] = useState([]);
  const [materialGroups, setMaterialGroups] = useState([]);
  const [unitOfMeasures, setUnitOfMeasures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDropdownData();
  }, []);

  const loadDropdownData = async () => {
    try {
      setLoading(true);
      const [typesRes, groupsRes, uomRes] = await Promise.all([
        materialAPI.getMaterialTypes(),
        materialAPI.getMaterialGroups(),
        materialAPI.getUnitOfMeasures(),
      ]);

      setMaterialTypes(typesRes.data || []);
      setMaterialGroups(groupsRes.data || []);
      setUnitOfMeasures(uomRes.data || []);
      setError('');
    } catch (err) {
      setError('Failed to load dropdowns: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (!formData.materialNumber.trim() || !formData.materialTypeId) {
      setError('Material Number and Type are required');
      return;
    }
    onNext();
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-start gap-3">
          <div className="text-blue-600 mt-1"><Package size={24} /></div>
          <div>
            <h3 className="font-semibold text-blue-900">Material Details</h3>
            <p className="text-sm text-blue-700 mt-1">Basic information for the material record</p>
          </div>
        </div>
      </div>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div>}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Material Number <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g., MAT-100001"
            value={formData.materialNumber}
            onChange={(e) => setFormData('materialNumber', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Material Type <span className="text-red-600">*</span>
          </label>
          <select
            value={formData.materialTypeId}
            onChange={(e) => setFormData('materialTypeId', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select type</option>
            {materialTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.typeName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Material Name</label>
        <input
          type="text"
          placeholder="Enter material name"
          value={formData.materialName}
          onChange={(e) => setFormData('materialName', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Unit of Measure</label>
          <select
            value={formData.unitOfMeasureId}
            onChange={(e) => setFormData('unitOfMeasureId', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select UoM</option>
            {unitOfMeasures.map((uom) => (
              <option key={uom.id} value={uom.id}>
                {uom.uomName} ({uom.uomCode})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Material Group</label>
          <select
            value={formData.materialGroupId}
            onChange={(e) => setFormData('materialGroupId', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select group</option>
            {materialGroups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.groupName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
        <textarea
          placeholder="Enter material description"
          value={formData.description}
          onChange={(e) => setFormData('description', e.target.value)}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <button
        onClick={handleNext}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
      >
        Continue to Next Step
      </button>
    </div>
  );
};

export default MaterialDetails;
