import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useBOMStore } from '../../store/useBOMStore'
import { bomAPI } from '../../utils/bomAPI'
import GeneralInformation from '../../components/bom/GeneralInformation'
import MaterialInformation from '../../components/bom/MaterialInformation'
import ChangeExplanation from '../../components/bom/ChangeExplanation'
import ComponentsSection from '../../components/bom/ComponentsSection'
import SuccessPage from '../../components/bom/SuccessPage'
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react'

const STEPS = [
  { num: 1, label: 'General Data' },
  { num: 2, label: 'Reason for Changes' },
  { num: 3, label: 'Components / Items' },
  { num: 4, label: 'Review & Approval' },
  { num: 5, label: 'Submit' }
]

export default function CreateBOM() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const sessionIdParam = searchParams.get('session')

  const {
    wizardStep, setWizardStep, nextStep, prevStep,
    formData, setFormData,
    addComponent, removeComponent, updateComponent,
    submittedData, setSubmittedData,
    resetForm, sessionId, ocrConfirmed
  } = useBOMStore()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isLoadingSession, setIsLoadingSession] = useState(false)
  const [sessionWarning, setSessionWarning] = useState('')

  // ── Load session data if arriving with a session param (and not already confirmed via review grid) ──
  useEffect(() => {
    if (sessionIdParam && !ocrConfirmed) {
      fetchSessionData(sessionIdParam)
    }
  }, [sessionIdParam])

  // Reset wizard step on mount
  useEffect(() => {
    setWizardStep(1)
  }, [])

  const fetchSessionData = async (sid) => {
    setIsLoadingSession(true)
    setError('')
    setSessionWarning('')

    try {
      const response = await fetch(`/api/enhanced-upload/preview/${sid}`)

      if (!response.ok) {
        if (response.status === 404) {
          setSessionWarning('Session expired or not found. You can fill the form manually.')
        } else {
          setSessionWarning(`Could not load session data (HTTP ${response.status}). Proceeding with manual entry.`)
        }
        setIsLoadingSession(false)
        return
      }

      const data = await response.json()

      if (data?.fields) {
        // Safely map each field — never crash on missing data
        safeSetField(data.fields, 'description', 'description')
        safeSetField(data.fields, 'priority', 'priority')
        safeSetField(data.fields, 'reason', 'reason')
        safeSetField(data.fields, 'baseQuantity', 'baseQuantity')
        safeSetField(data.fields, 'unitOfMeasure', 'unitOfMeasure')
        safeSetField(data.fields, 'changeExplanation', 'changeExplanation')

        // Material number — safe resolution
        const materialNo = data.fields?.materialNumber?.currentValue
        if (materialNo) {
          try {
            const materialsRes = await bomAPI.getMaterials()
            const foundMaterial = (materialsRes.data || []).find(
              m => m.materialCode && m.materialCode.toLowerCase() === String(materialNo).toLowerCase()
            )
            if (foundMaterial) {
              setFormData('materialId', foundMaterial.id)
              setFormData('materialName', foundMaterial.materialName)
            } else {
              // DO NOT CRASH — just warn
              console.warn('OCR material number not found in materials list:', materialNo)
              setSessionWarning(`Material "${materialNo}" from OCR was not found. Please select it manually in Step 2.`)
            }
          } catch (mErr) {
            console.error('Failed to resolve material during auto-fill:', mErr)
          }
        }

        // Components — safe
        const compsField = data.fields?.components?.currentValue
        if (compsField && Array.isArray(compsField)) {
          setFormData('components', compsField.map((c, index) => ({
            id: Date.now() + index,
            componentNumber: c?.componentNumber || '',
            description: c?.description || '',
            quantity: Number(c?.quantity) || 1,
            unitOfMeasure: c?.unitOfMeasure || 'EA'
          })))
        }
      }
    } catch (err) {
      console.error('Session load error:', err)
      setSessionWarning('Error loading session: ' + (err?.message || 'Unknown error') + '. You can fill the form manually.')
    } finally {
      setIsLoadingSession(false)
    }
  }

  const safeSetField = (fields, ocrKey, formKey) => {
    try {
      const val = fields?.[ocrKey]?.currentValue
      if (val != null && String(val).trim() !== '') {
        setFormData(formKey, String(val))
      }
    } catch {
      // Silently ignore — never crash the wizard
    }
  }

  // ── Form handlers ──
  const handleInputChange = (field, value) => setFormData(field, value)
  const handleAddComponent = (component) => addComponent(component)
  const handleRemoveComponent = (componentId) => removeComponent(componentId)

  // ── Submit handler ──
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
        partId: Number(formData.partId) || null,
        usageId: Number(formData.usageId) || null,
        materialId: Number(formData.materialId) || null,
        changeExplanation: formData.changeExplanation,
        templateId: formData.templateId,
        dynamicData: formData.dynamicData,
        components: formData.components.map(c => ({
          componentNumber: c.componentNumber,
          description: c.description,
          quantity: c.quantity,
          unitOfMeasure: c.unitOfMeasure
        }))
      }

      const response = await bomAPI.createBom(submitData)

      if (response.success) {
        // Confirm the auto-fill session if present
        const sid = sessionIdParam || sessionId
        if (sid) {
          try {
            await fetch('/api/enhanced-upload/confirm-autofill', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId: sid,
                domain: 'BOM',
                recordId: response.data?.id,
                userModifications: {
                  description: formData.description,
                  priority: formData.priority,
                  reason: formData.reason,
                  materialId: formData.materialId,
                  components: formData.components
                }
              })
            })
          } catch (cErr) {
            console.error('Failed to confirm autofill session:', cErr)
            // Non-critical — don't block success
          }
        }

        setSubmittedData(response.data)
        setWizardStep(5)
      } else {
        setError('Failed to submit BOM request. Please try again.')
      }
    } catch (err) {
      setError(err?.message || 'An error occurred while submitting.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Validation ──
  const isStep1Valid = !!(formData.description && formData.type && formData.priority && formData.templateId)
  const isStep2Valid = true // Part/Usage/Material are helpful but not blocking
  const canSubmit = isStep1Valid

  // ── Success Page ──
  if (wizardStep === 5 && submittedData) {
    return <SuccessPage bomData={submittedData} />
  }

  // ── Loading State ──
  if (isLoadingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 size={40} className="animate-spin text-red-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading session data...</p>
          <p className="text-gray-400 text-sm mt-1">Auto-filling form from uploaded document</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Create BOM Change Request</h1>
        <p className="text-gray-500 text-sm mb-8">
          {sessionIdParam ? 'Auto-filled from uploaded document. Review and submit.' : 'Fill in the details below to create a new BOM change request.'}
        </p>

        {/* ── Step Indicator ── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-3">
            {STEPS.slice(0, 4).map((step, i) => (
              <div key={step.num} className="flex items-center flex-1">
                <button
                  onClick={() => step.num <= wizardStep && setWizardStep(step.num)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    step.num < wizardStep
                      ? 'bg-green-500 text-white'
                      : step.num === wizardStep
                        ? 'bg-red-600 text-white ring-4 ring-red-100'
                        : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {step.num < wizardStep ? <CheckCircle size={18} /> : step.num}
                </button>
                {i < 3 && (
                  <div className={`h-0.5 flex-1 mx-3 rounded ${
                    step.num < wizardStep ? 'bg-green-400' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs font-medium">
            {STEPS.slice(0, 4).map((step) => (
              <span key={step.num} className={`flex-1 text-center ${
                step.num === wizardStep ? 'text-red-600 font-bold' : 'text-gray-500'
              }`}>
                {step.label}
              </span>
            ))}
          </div>
        </div>

        {/* ── Warnings / Errors ── */}
        {sessionWarning && (
          <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
            <AlertTriangle size={18} className="flex-shrink-0" />
            {sessionWarning}
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* ═══ STAGE 1: General Data ═══ */}
        {wizardStep === 1 && (
          <>
            <GeneralInformation formData={formData} onInputChange={handleInputChange} />
            <div className="flex gap-4 justify-end mt-6">
              <button
                onClick={() => navigate('/bom/upload')}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => setWizardStep(2)}
                disabled={!isStep1Valid}
                className={`px-6 py-2.5 rounded-lg font-semibold text-sm text-white transition-colors ${
                  isStep1Valid ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                Next: Reason for Changes →
              </button>
            </div>
          </>
        )}

        {/* ═══ STAGE 2: Reason for Changes ═══ */}
        {wizardStep === 2 && (
          <>
            <MaterialInformation formData={formData} onInputChange={handleInputChange} />
            <ChangeExplanation formData={formData} onInputChange={handleInputChange} />
            <div className="flex gap-4 justify-end mt-6">
              <button
                onClick={() => setWizardStep(1)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
              >
                ← Back
              </button>
              <button
                onClick={() => setWizardStep(3)}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold text-sm"
              >
                Next: Components →
              </button>
            </div>
          </>
        )}

        {/* ═══ STAGE 3: Components / Items ═══ */}
        {wizardStep === 3 && (
          <>
            <ComponentsSection
              components={formData.components}
              onAddComponent={handleAddComponent}
              onRemoveComponent={handleRemoveComponent}
              onUpdateComponent={updateComponent}
            />
            <div className="flex gap-4 justify-end mt-6">
              <button
                onClick={() => setWizardStep(2)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
              >
                ← Back
              </button>
              <button
                onClick={() => setWizardStep(4)}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold text-sm"
              >
                Next: Review & Submit →
              </button>
            </div>
          </>
        )}

        {/* ═══ STAGE 4: Review & Approval ═══ */}
        {wizardStep === 4 && (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Review & Submit</h2>

              {/* General Info Summary */}
              <div className="border-b border-gray-100 pb-5 mb-5">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">General Data</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-gray-500">Description:</span> <span className="font-medium text-gray-900 ml-1">{formData.description || '—'}</span></div>
                  <div><span className="text-gray-500">Type:</span> <span className="font-medium text-gray-900 ml-1">{formData.type || '—'}</span></div>
                  <div><span className="text-gray-500">Due Date:</span> <span className="font-medium text-gray-900 ml-1">{formData.dueDate || '—'}</span></div>
                  <div><span className="text-gray-500">Priority:</span> <span className="font-medium text-gray-900 ml-1">{formData.priority || '—'}</span></div>
                  <div className="col-span-2"><span className="text-gray-500">Reason:</span> <span className="font-medium text-gray-900 ml-1">{formData.reason || '—'}</span></div>
                </div>
              </div>

              {/* Material Info Summary */}
              <div className="border-b border-gray-100 pb-5 mb-5">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">Material & Change Info</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-gray-500">Part:</span> <span className="font-medium text-gray-900 ml-1">{formData.partName || '—'}</span></div>
                  <div><span className="text-gray-500">Usage:</span> <span className="font-medium text-gray-900 ml-1">{formData.usageName || '—'}</span></div>
                  <div><span className="text-gray-500">Material:</span> <span className="font-medium text-gray-900 ml-1">{formData.materialName || '—'}</span></div>
                  <div className="col-span-2"><span className="text-gray-500">Explanation:</span> <span className="font-medium text-gray-900 ml-1">{formData.changeExplanation || '—'}</span></div>
                </div>
              </div>

              {/* Dynamic Data Summary */}
              {formData.dynamicData && Object.keys(formData.dynamicData).length > 0 && (
                <div className="border-b border-gray-100 pb-5 mb-5">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">Template Data</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {Object.entries(formData.dynamicData).map(([key, value]) => (
                      <div key={key}>
                        <span className="text-gray-500">{key}:</span> 
                        <span className="font-medium text-gray-900 ml-1">
                          {value === true ? 'Yes' : value === false ? 'No' : value || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Components Summary */}
              <div className="pb-2 mb-4">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
                  Components ({formData.components.length})
                </h3>
                {formData.components.length > 0 ? (
                  <div className="space-y-2">
                    {formData.components.map((comp) => (
                      <div key={comp.id} className="text-sm bg-gray-50 p-3 rounded-lg flex justify-between">
                        <div>
                          <span className="font-semibold text-gray-900">{comp.componentNumber}</span>
                          <span className="text-gray-500 ml-2">{comp.description}</span>
                        </div>
                        <span className="text-gray-600">Qty: {comp.quantity} {comp.unitOfMeasure}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic">No components added</p>
                )}
              </div>

              {/* Workflow Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                <p className="font-semibold text-blue-800 mb-1">Workflow Routing</p>
                <p className="text-blue-700">
                  This request will be auto-routed to the BOM Approver group with status <span className="font-bold">"In Review"</span>.
                  It will appear in the Pending Approval tab.
                </p>
              </div>
            </div>

            <div className="flex gap-4 justify-end">
              <button
                onClick={() => setWizardStep(3)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
              >
                ← Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !canSubmit}
                className={`px-8 py-2.5 rounded-lg font-bold text-sm text-white transition-colors ${
                  isSubmitting || !canSubmit
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  'Submit Change Request'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
