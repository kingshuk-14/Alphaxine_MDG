import React, { useState } from 'react';
import MaterialDetails from '../../components/material/MaterialDetails';
import MaterialDescription from '../../components/material/MaterialDescription';
import MaterialSuccess from '../../components/material/MaterialSuccess';
import useMaterialStore from '../../store/useMaterialStore';
import { materialAPI } from '../../utils/materialAPI';
import { AuthContext } from '../../context/AuthContext';
import { useContext } from 'react';
import { AlertTriangle } from 'lucide-react';

const CreateMaterial = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { formData, setSubmittedData, resetForm } = useMaterialStore();
  const { user, permissions } = useContext(AuthContext);
  const isReadOnly = user?.role !== 'SUPER_ADMIN' && permissions?.['Material Create'] === 'READ_ONLY';

  const handleNext = () => {
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      const materialData = {
        materialNumber: formData.materialNumber,
        materialName: formData.materialName,
        materialTypeId: formData.materialTypeId ? parseInt(formData.materialTypeId) : null,
        materialGroupId: formData.materialGroupId ? parseInt(formData.materialGroupId) : null,
        unitOfMeasureId: formData.unitOfMeasureId ? parseInt(formData.unitOfMeasureId) : null,
        description: formData.description,
        reasonForChange: formData.reasonForChange,
        submittedBy: user?.username || 'Unknown',
      };

      const response = await materialAPI.createMaterial(materialData);

      if (response.success) {
        setSubmittedData(response.data);
        setStep(3);
      } else {
        setError(response.message || 'Failed to create material');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while creating the material');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnother = () => {
    resetForm();
    setStep(1);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Create Material</h1>
        <p className="text-gray-600 mt-2">Submit a new material master change request using the guided form below.</p>
      </div>

      {isReadOnly && (
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
          <AlertTriangle size={18} className="flex-shrink-0" />
          You have Read Only access. You can view the form but cannot submit a change request.
        </div>
      )}

      {/* Step Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center gap-8">
          {/* Step 1 */}
          <div className="flex flex-col items-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition ${
                step >= 1 ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              1
            </div>
            <p className="text-sm mt-2 font-medium text-gray-700">Material Details</p>
          </div>

          {/* Line 1 */}
          <div
            className={`flex-1 h-1 transition ${step >= 2 ? 'bg-amber-600' : 'bg-gray-300'}`}
            style={{ maxWidth: '100px' }}
          ></div>

          {/* Step 2 */}
          <div className="flex flex-col items-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition ${
                step >= 2 ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              2
            </div>
            <p className="text-sm mt-2 font-medium text-gray-700">Change Reason</p>
          </div>

          {/* Line 2 */}
          <div
            className={`flex-1 h-1 transition ${step >= 3 ? 'bg-amber-600' : 'bg-gray-300'}`}
            style={{ maxWidth: '100px' }}
          ></div>

          {/* Step 3 */}
          <div className="flex flex-col items-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition ${
                step >= 3 ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              ✓
            </div>
            <p className="text-sm mt-2 font-medium text-gray-700">Confirmed</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Form Content */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        {step === 1 && <MaterialDetails onNext={handleNext} />}

        {step === 2 && (
          <div>
            <div className={isReadOnly ? "opacity-60 pointer-events-none" : ""}>
              <MaterialDescription onNext={handleSubmit} onBack={handleBack} />
            </div>
            {isReadOnly && <p className="text-red-500 mt-2 text-center text-sm">Submit is disabled in read-only mode.</p>}
            {loading && <div className="mt-4 text-center">Submitting...</div>}
          </div>
        )}

        {step === 3 && <MaterialSuccess />}
      </div>
    </div>
  );
};

export default CreateMaterial;
