import React, { useState, useEffect, useContext } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import { useBOMStore } from '../../store/useBOMStore'
import { bomAPI } from '../../utils/bomAPI'
import GeneralInformation from '../../components/bom/GeneralInformation'
import MaterialInformation from '../../components/bom/MaterialInformation'
import ChangeExplanation from '../../components/bom/ChangeExplanation'
import ComponentsSection from '../../components/bom/ComponentsSection'
import CustomItemsSpreadsheet from '../../components/bom/CustomItemsSpreadsheet'
import SuccessPage from '../../components/bom/SuccessPage'
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react'

const STEPS = [
  { num: 1, label: 'General Data' },
  { num: 2, label: 'Custom Items' }, // Only for manual workflow
  { num: 3, label: 'Review & Approval' },
  { num: 4, label: 'Submit' }
]

export default function CreateBOM() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const sessionIdParam = searchParams.get('session')

  const {
    wizardStep, setWizardStep, nextStep, prevStep,
    formData, setFormData,
    addDynamicItem, removeDynamicItem, updateDynamicItemField, removeDynamicItemField, setCustomColumns,
    addComponent, removeComponent, updateComponent,
    submittedData, setSubmittedData,
    resetForm, sessionId, ocrConfirmed,
    isDraft, setDraft
  } = useBOMStore()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isLoadingSession, setIsLoadingSession] = useState(false)
  const [sessionWarning, setSessionWarning] = useState('')
  const [draftSaved, setDraftSaved] = useState(false)
  const { user, permissions } = useContext(AuthContext)
  const isReadOnly = user?.role !== 'SUPER_ADMIN' && permissions?.['BOM Create'] === 'READ_ONLY'

  // ── Cleanup on unmount unless saved as draft ──
  useEffect(() => {
    return () => {
      if (!useBOMStore.getState().isDraft) {
        useBOMStore.getState().resetForm()
      }
    }
  }, [])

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

        // Dynamic Template Items — safe
        const dynamicItemsField = data.fields?.dynamicItems?.currentValue
        if (dynamicItemsField && Array.isArray(dynamicItemsField)) {
          const newItems = dynamicItemsField.map((item, index) => ({
            ...item,
            _id: Date.now() + index
          }))
          setFormData('dynamicItems', newItems)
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
  
  const handleSaveDraft = () => {
    setDraft(true)
    setDraftSaved(true)
    setTimeout(() => setDraftSaved(false), 3000)
  }

  const handleCancel = () => {
    resetForm()
  }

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
        dynamicItems: formData.dynamicItems,
        customColumns: formData.customColumns,
        submittedBy: user?.username || 'Unknown',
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

        // On successful submit, clear the draft state so it resets properly next time
        setDraft(false)
        setSubmittedData(response.data)
        setWizardStep(4)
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
  const isStep1Valid = !!(formData.description && formData.type && formData.priority)
  const isStep2Valid = true // Part/Usage/Material are helpful but not blocking
  const canSubmit = isStep1Valid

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

        {isReadOnly && (
          <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
            <AlertTriangle size={18} className="flex-shrink-0" />
            You have Read Only access. You can view the form but cannot submit a change request.
          </div>
        )}

        {/* ── Step Indicator ── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-3">
            {STEPS.slice(0, 3).map((step, i) => {
              // Hide step 2 if template is selected
              if (formData.templateId && step.num === 2) return null;
              
              // Map display number correctly based on workflow
              const displayStep = formData.templateId && step.num > 1 ? step.num - 1 : step.num;
              const isCurrentStep = step.num === wizardStep;
              const isPastStep = step.num < wizardStep;

              return (
                <div key={step.num} className="flex items-center flex-1">
                  <button
                    onClick={() => isPastStep && setWizardStep(step.num)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                      isPastStep
                        ? 'bg-green-500 text-white'
                        : isCurrentStep
                          ? 'bg-amber-600 text-white ring-4 ring-amber-100'
                          : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {isPastStep ? <CheckCircle size={18} /> : displayStep}
                  </button>
                  {i < 2 && (
                    <div className={`h-0.5 flex-1 mx-3 rounded ${
                      isPastStep ? 'bg-green-400' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
          <div className="flex justify-between text-xs font-medium">
            {STEPS.slice(0, 3).map((step) => {
              if (formData.templateId && step.num === 2) return null;
              return (
                <span key={step.num} className={`flex-1 text-center ${
                  step.num === wizardStep ? 'text-red-600 font-bold' : 'text-gray-500'
                }`}>
                  {step.label}
                </span>
              )
            })}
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
            <div className="flex gap-4 justify-between mt-6">
              <div className="flex gap-4">
                <button
                  onClick={handleCancel}
                  className="px-6 py-2.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium text-sm transition-colors"
                >
                  Clear Form
                </button>
                <button
                  onClick={handleSaveDraft}
                  className={`px-6 py-2.5 border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 font-medium text-sm transition-colors ${draftSaved ? 'bg-blue-50' : ''}`}
                >
                  {draftSaved ? '✓ Saved as Draft' : 'Save as Draft'}
                </button>
              </div>
              <button
                onClick={() => setWizardStep(formData.templateId ? 3 : 2)}
                disabled={!isStep1Valid}
                className={`px-6 py-2.5 rounded-lg font-semibold text-sm text-white transition-colors ${
                  isStep1Valid ? 'bg-amber-600 hover:bg-amber-700' : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                {formData.templateId ? 'Next: Review & Submit →' : 'Next: Custom Items →'}
              </button>
            </div>
          </>
        )}

        {/* ═══ STAGE 2: Custom Items (Manual Only) ═══ */}
        {wizardStep === 2 && !formData.templateId && (
          <>
            <CustomItemsSpreadsheet
              formData={formData}
              addDynamicItem={addDynamicItem}
              removeDynamicItem={removeDynamicItem}
              updateDynamicItemField={updateDynamicItemField}
              removeDynamicItemField={removeDynamicItemField}
              customColumns={formData.customColumns}
              setCustomColumns={setCustomColumns}
              onInputChange={handleInputChange}
            />
            <div className="flex gap-4 justify-end mt-6">
              <button
                onClick={() => setWizardStep(1)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
              >
                ← Back
              </button>
              <button
                onClick={() => setWizardStep(3)}
                className="px-6 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-semibold text-sm"
              >
                Next: Review & Submit →
              </button>
            </div>
          </>
        )}

        {/* ═══ STAGE 3: Review & Approval ═══ */}
        {wizardStep === 3 && (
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
              { (formData.partName || formData.usageName || formData.materialName || formData.changeExplanation) && (
              <div className="border-b border-gray-100 pb-5 mb-5">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
                  {(formData.partName || formData.usageName || formData.materialName) ? 'Material & Change Info' : 'Change Explanation'}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {(formData.partName || formData.usageName || formData.materialName) && (
                    <>
                      <div><span className="text-gray-500">Part:</span> <span className="font-medium text-gray-900 ml-1">{formData.partName || '—'}</span></div>
                      <div><span className="text-gray-500">Usage:</span> <span className="font-medium text-gray-900 ml-1">{formData.usageName || '—'}</span></div>
                      <div><span className="text-gray-500">Material:</span> <span className="font-medium text-gray-900 ml-1">{formData.materialName || '—'}</span></div>
                    </>
                  )}
                  {formData.changeExplanation && (
                    <div className="col-span-2"><span className="text-gray-500">Explanation:</span> <span className="font-medium text-gray-900 ml-1">{formData.changeExplanation}</span></div>
                  )}
                </div>
              </div>
              )}

              {/* Dynamic Items Summary (Both Template and Custom Spreadsheet) */}
              {formData.dynamicItems && formData.dynamicItems.length > 0 && (
                <div className="border-b border-gray-100 pb-5 mb-5">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
                    {formData.templateId ? 'Template Items' : 'Custom Items'} ({formData.dynamicItems.length})
                  </h3>
                  <div className="border border-gray-200 rounded-lg overflow-x-auto shadow-sm">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-bold">
                        <tr>
                          {Object.keys(formData.dynamicItems[0]).filter(k => k !== '_id').map(key => (
                            <th key={key} className="px-6 py-3">{key}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {formData.dynamicItems.map((item, index) => (
                          <tr key={item._id || index} className="hover:bg-gray-50 transition-colors">
                            {Object.entries(item).filter(([k]) => k !== '_id').map(([key, value]) => (
                              <td key={key} className="px-6 py-4 text-gray-800 font-medium whitespace-nowrap">
                                {value === true ? 'Yes' : value === false ? 'No' : value || '—'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Workflow Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                <p className="font-semibold text-blue-800 mb-1">Workflow Routing</p>
                <p className="text-blue-700">
                  This request will be auto-routed to the BOM Approver group with status <span className="font-bold">"In Review"</span>.
                  It will appear in the Pending Approval tab.
                </p>
              </div>
            </div>

            <div className="flex gap-4 justify-end mt-6">
              <button
                onClick={() => setWizardStep(formData.templateId ? 1 : 2)}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
              >
                ← Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !canSubmit || isReadOnly}
                className={`px-8 py-2.5 rounded-lg font-bold text-sm text-white transition-colors ${
                  isSubmitting || !canSubmit || isReadOnly
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
                title={isReadOnly ? "You have read-only access" : ""}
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

        {/* ═══ STAGE 4: Success Page ═══ */}
        {wizardStep === 4 && submittedData && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
            <SuccessPage bomData={submittedData} />
          </div>
        )}
      </div>
    </div>
  )
}
