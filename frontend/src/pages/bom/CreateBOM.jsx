import React, { useState } from 'react'
import { useBOMStore } from '../../store/useBOMStore'
import { bomAPI } from '../../utils/bomAPI'
import GeneralInformation from '../../components/bom/GeneralInformation'
import MaterialInformation from '../../components/bom/MaterialInformation'
import ChangeExplanation from '../../components/bom/ChangeExplanation'
import ComponentsSection from '../../components/bom/ComponentsSection'
import SuccessPage from '../../components/bom/SuccessPage'

export default function CreateBOM() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  
  const { formData, setFormData, addComponent, removeComponent, submittedData, setSubmittedData, resetForm } = useBOMStore()

  const handleInputChange = (field, value) => {
    setFormData(field, value)
  }

  const handleAddComponent = (component) => {
    addComponent(component)
  }

  const handleRemoveComponent = (componentId) => {
    removeComponent(componentId)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError('')
    
    try {
      const submitData = {
        description: formData.description,
        type: formData.type,
        dueDate: formData.dueDate,
        priority: formData.priority,
        reason: formData.reason,
        partId: Number(formData.partId),
        usageId: Number(formData.usageId),
        materialId: Number(formData.materialId),
        changeExplanation: formData.changeExplanation,
        components: formData.components.map(c => ({
          componentNumber: c.componentNumber,
          description: c.description,
          quantity: c.quantity,
          unitOfMeasure: c.unitOfMeasure
        }))
      }

      const response = await bomAPI.createBom(submitData)
      
      if (response.success) {
        setSubmittedData(response.data)
        setCurrentStep(5) // Success step
      } else {
        setError('Failed to submit BOM request. Please try again.')
      }
    } catch (err) {
      setError(err.message || 'An error occurred while submitting the form.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isStep1Valid = formData.description && formData.type && formData.priority
  const isStep2Valid = formData.partId && formData.usageId && formData.materialId
  const isStep3Valid = true
  const isStep4Valid = true

  if (currentStep === 5) {
    return <SuccessPage bomData={submittedData} />
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Create BOM Change Request</h1>
      <p className="text-gray-600 mb-6">Follow the steps below to create a new BOM change request</p>

      {/* Step Indicator */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-center flex-1">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                  step <= currentStep
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                {step}
              </div>
              {step < 4 && (
                <div
                  className={`h-1 flex-1 mx-2 ${
                    step < currentStep ? 'bg-red-600' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        
        <div className="flex justify-between text-sm mb-2">
          <span className={currentStep === 1 ? 'font-semibold text-red-600' : 'text-gray-600'}>
            General Info
          </span>
          <span className={currentStep === 2 ? 'font-semibold text-red-600' : 'text-gray-600'}>
            Request for Changes
          </span>
          <span className={currentStep === 3 ? 'font-semibold text-red-600' : 'text-gray-600'}>
            Components/Items
          </span>
          <span className={currentStep === 4 ? 'font-semibold text-red-600' : 'text-gray-600'}>
            Pending Approval
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Step 1: General Information */}
      {currentStep === 1 && (
        <>
          <GeneralInformation formData={formData} onInputChange={handleInputChange} />
          <div className="flex gap-4 justify-end mb-8">
            <button
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => setCurrentStep(2)}
              disabled={!isStep1Valid}
              className={`px-6 py-2 rounded-lg font-medium text-white ${
                isStep1Valid ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Step 2: Reason for Change */}
      {currentStep === 2 && (
        <>
          <MaterialInformation
            formData={formData}
            onInputChange={handleInputChange}
            onSelectPart={() => {}}
            onSelectUsage={() => {}}
            onSelectMaterial={() => {}}
          />
          <ChangeExplanation formData={formData} onInputChange={handleInputChange} />
          <div className="flex gap-4 justify-end mb-8">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Back
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              disabled={!isStep2Valid}
              className={`px-6 py-2 rounded-lg font-medium text-white ${
                isStep2Valid ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Step 3: Components */}
      {currentStep === 3 && (
        <>
          <ComponentsSection
            components={formData.components}
            onAddComponent={handleAddComponent}
            onRemoveComponent={handleRemoveComponent}
          />
          <div className="flex gap-4 justify-end mb-8">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Back
            </button>
            <button
              onClick={() => setCurrentStep(4)}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Step 4: Review & Submit */}
      {currentStep === 4 && (
        <>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Review & Submit</h2>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="border-b pb-4">
                <h3 className="font-semibold text-gray-800 mb-2">General Information</h3>
                <p className="text-sm text-gray-600"><strong>Description:</strong> {formData.description}</p>
                <p className="text-sm text-gray-600"><strong>Type:</strong> {formData.type}</p>
                <p className="text-sm text-gray-600"><strong>Due Date:</strong> {formData.dueDate}</p>
                <p className="text-sm text-gray-600"><strong>Priority:</strong> {formData.priority}</p>
                <p className="text-sm text-gray-600"><strong>Reason:</strong> {formData.reason}</p>
              </div>

              <div className="border-b pb-4">
                <h3 className="font-semibold text-gray-800 mb-2">Material Information</h3>
                <p className="text-sm text-gray-600"><strong>Part:</strong> {formData.partName}</p>
                <p className="text-sm text-gray-600"><strong>Usage:</strong> {formData.usageName}</p>
                <p className="text-sm text-gray-600"><strong>Material:</strong> {formData.materialName}</p>
              </div>

              <div className="border-b pb-4">
                <h3 className="font-semibold text-gray-800 mb-2">Change Explanation</h3>
                <p className="text-sm text-gray-600">{formData.changeExplanation}</p>
              </div>

              {formData.components.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Components ({formData.components.length})</h3>
                  <div className="space-y-2">
                    {formData.components.map((comp) => (
                      <div key={comp.id} className="text-sm bg-gray-50 p-3 rounded">
                        <p className="text-gray-800"><strong>{comp.componentNumber}</strong> - {comp.description}</p>
                        <p className="text-gray-600">Qty: {comp.quantity} {comp.unitOfMeasure}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 justify-end mb-8">
            <button
              onClick={() => setCurrentStep(3)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`px-6 py-2 rounded-lg font-medium text-white ${
                isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
