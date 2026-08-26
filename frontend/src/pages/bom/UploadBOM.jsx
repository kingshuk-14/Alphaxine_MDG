import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Download, File, CheckCircle, AlertTriangle, XCircle, Edit3, ChevronRight, RotateCcw, Search } from 'lucide-react'
import { useBOMStore } from '../../store/useBOMStore'
import { bomAPI } from '../../utils/bomAPI'
import { AuthContext } from '../../context/AuthContext'
import { useContext } from 'react'

// ─── Phase Constants ───
const PHASE_UPLOAD = 'upload'
const PHASE_REVIEW = 'review'
const PHASE_ERROR  = 'error'
const PHASE_SUCCESS = 'success'

export default function UploadBOM() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { setSessionMeta, setOcrReviewData, confirmOcrData, resetForm } = useBOMStore()
  
  const { user, permissions } = useContext(AuthContext)
  const isReadOnly = user?.role !== 'SUPER_ADMIN' && permissions?.['BOM Upload'] === 'READ_ONLY'

  // ── Upload state ──
  const [phase, setPhase] = useState(PHASE_UPLOAD)
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const [fileName, setFileName] = useState('')

  // ── OCR Review state ──
  const [reviewFields, setReviewFields] = useState([])
  const [extractedDynamicItems, setExtractedDynamicItems] = useState(null)
  const [materialsList, setMaterialsList] = useState([])
  const [sessionId, setLocalSessionId] = useState(null)
  const [documentId, setLocalDocumentId] = useState(null)
  const [ocrConfidence, setOcrConfidence] = useState(0)
  const [confirming, setConfirming] = useState(false)
  const [createdBomId, setCreatedBomId] = useState(null)

  // ── Template selection state ──
  const [activeTemplates, setActiveTemplates] = useState([])
  const [selectedTemplateId, setSelectedTemplateId] = useState('')
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true)

  // ── Load materials list & templates on mount ──
  useEffect(() => {
    const loadData = async () => {
      try {
        const matRes = await bomAPI.getMaterials()
        setMaterialsList(matRes.data || [])
      } catch (err) {
        console.warn('Could not load materials list for validation:', err)
      }

      try {
        const { templateAPI } = await import('../../utils/templateAPI')
        const tplRes = await templateAPI.getActiveTemplates()
        setActiveTemplates(tplRes.data || [])
      } catch (err) {
        console.warn('Could not load templates:', err)
      } finally {
        setIsLoadingTemplates(false)
      }
    }
    loadData()
  }, [])

  // ── File Handlers ──
  const handleFileDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    const files = e.dataTransfer.files
    if (files && files.length > 0) processFile(files[0])
  }

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0])
    }
  }

  const processFile = async (file) => {
    const ext = file.name.split('.').pop().toLowerCase()
    const allowed = ['pdf', 'csv', 'xlsx', 'xls']
    if (!allowed.includes(ext)) {
      setError('Only PDF, Excel, and CSV files are supported.')
      return
    }
    if (file.size > 25 * 1024 * 1024) {
      setError('File size exceeds 25MB limit.')
      return
    }

    setFileName(file.name)
    setUploading(true)
    setError('')
    setUploadProgress(10)

    try {
      const formData = new FormData()
      formData.append('file', file)

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 15, 85))
      }, 400)

      let url = '/api/enhanced-upload/parse?domain=BOM'
      if (selectedTemplateId) {
        url += `&templateId=${selectedTemplateId}`
      }

      const response = await fetch(url, {
        method: 'POST',
        body: formData
      })

      clearInterval(progressInterval)
      setUploadProgress(95)

      if (!response.ok) {
        const errBody = await response.text().catch(() => '')
        throw new Error(errBody || `Upload failed (HTTP ${response.status})`)
      }

      const data = await response.json()
      setUploadProgress(100)

      if (data.sessionId) {
        setLocalSessionId(data.sessionId)
        setLocalDocumentId(data.documentId)
        setSessionMeta(data.sessionId, data.documentId)

        // If a template was selected and dynamic items are present, they are inside the preview
        // Fetch preview data for the review grid
        await loadReviewData(data.sessionId, !!selectedTemplateId)
      } else {
        throw new Error('Server did not return a session ID. The document may not have parseable content.')
      }
    } catch (err) {
      console.error('Upload/parse error:', err)
      setError(err.message || 'Upload failed. Please try again.')
      setPhase(PHASE_ERROR)
    } finally {
      setUploading(false)
    }
  }

  // ── Load review data from the preview endpoint ──
  const loadReviewData = async (sid) => {
    try {
      const res = await fetch(`/api/enhanced-upload/preview/${sid}`)
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error('Session not found. Please re-upload the file.')
        }
        throw new Error(`Failed to load preview (HTTP ${res.status})`)
      }

      const preview = await res.json()
      setOcrConfidence(preview.overallConfidence || 0)
      setOcrReviewData(preview)

      // Build review field rows from the preview fields
      const fields = preview.fields || {}
      const rows = Object.entries(fields).map(([fieldName, fieldData]) => {
        const extractedVal = fieldData?.extractedValue != null ? fieldData.extractedValue : ''
        const currentVal = fieldData?.currentValue != null ? fieldData.currentValue : ''

        const confidence = fieldData?.confidence || 0

        // Validate material number against materials list
        let status = 'valid'
        let suggestion = ''
        if (fieldName === 'materialNumber' && currentVal) {
          const found = materialsList.find(
            m => m.materialCode && m.materialCode.toLowerCase() === currentVal.toLowerCase()
          )
          if (!found) {
            status = 'error'
            suggestion = `"${currentVal}" not found in materials list`
          }
        } else if (!currentVal || (typeof currentVal === 'string' && currentVal.trim() === '') || (Array.isArray(currentVal) && currentVal.length === 0)) {
          status = 'warning'
          suggestion = 'Empty — requires manual entry'
        } else if (confidence < 0.7) {
          status = 'warning'
          suggestion = 'Low confidence OCR read'
        }

        return {
          fieldName,
          label: formatFieldLabel(fieldName),
          extractedValue: extractedVal,
          currentValue: currentVal,
          confidence,
          status,
          suggestion,
          editing: false
        }
      })

      const standardRows = rows.filter(r => r.fieldName !== 'dynamicItems')
      const dynamicItemsRow = rows.find(r => r.fieldName === 'dynamicItems')
      
      setReviewFields(standardRows)
      if (dynamicItemsRow && Array.isArray(dynamicItemsRow.extractedValue)) {
        setExtractedDynamicItems(dynamicItemsRow.extractedValue)
      } else {
        setExtractedDynamicItems(null)
      }
      
      setPhase(PHASE_REVIEW)
    } catch (err) {
      console.error('Preview load error:', err)
      setError(err.message)
      setPhase(PHASE_ERROR)
    }
  }

  // ── Review Grid Actions ──
  const updateFieldValue = (index, newValue) => {
    setReviewFields(prev => prev.map((f, i) => {
      if (i !== index) return f

      let status = 'valid'
      let suggestion = ''
      if (f.fieldName === 'materialNumber' && newValue) {
        const found = materialsList.find(
          m => m.materialCode && m.materialCode.toLowerCase() === newValue.toLowerCase()
        )
        if (!found) {
          status = 'error'
          suggestion = `"${newValue}" not found in materials list`
        }
      } else if (!newValue || (typeof newValue === 'string' && newValue.trim() === '') || (Array.isArray(newValue) && newValue.length === 0)) {
        status = 'warning'
        suggestion = 'Empty — requires manual entry'
      }

      return { ...f, currentValue: newValue, status, suggestion, editing: false }
    }))
  }

  const toggleEditing = (index) => {
    setReviewFields(prev => prev.map((f, i) =>
      i === index ? { ...f, editing: !f.editing } : f
    ))
  }

  const selectMaterialForField = (index, material) => {
    setReviewFields(prev => prev.map((f, i) => {
      if (i !== index) return f
      return {
        ...f,
        currentValue: material.materialCode,
        status: 'valid',
        suggestion: '',
        editing: false
      }
    }))
  }

  // ── Confirm & Proceed ──
  const handleConfirmAndProceed = async () => {
    setConfirming(true)
    setError('')

    try {
      // Build corrected data map
      const correctedFields = {}
      for (const field of reviewFields) {
        correctedFields[field.fieldName] = field.currentValue
      }

      if (extractedDynamicItems) {
        correctedFields.dynamicItems = extractedDynamicItems
      }

      // Resolve material ID if materialNumber was corrected
      if (correctedFields.materialNumber) {
        const mat = materialsList.find(
          m => m.materialCode && m.materialCode.toLowerCase() === correctedFields.materialNumber.toLowerCase()
        )
        if (mat) {
          correctedFields.materialId = mat.id
          correctedFields.materialName = mat.materialName
        }
      }

      let finalComponents = []
      if (Array.isArray(correctedFields.components)) {
        finalComponents = correctedFields.components.map(c => ({
          componentNumber: c.componentNumber || '',
          description: c.description || '',
          quantity: Number(c.quantity) || 1,
          unitOfMeasure: c.unitOfMeasure || 'EA'
        }))
      }

      const submitData = {
        description: correctedFields.description || '',
        type: correctedFields.type || 'BOM Change Request',
        dueDate: correctedFields.dueDate || '',
        priority: correctedFields.priority || '',
        reason: correctedFields.reason || '',
        partId: Number(correctedFields.partId) || null,
        usageId: Number(correctedFields.usageId) || null,
        materialId: Number(correctedFields.materialId) || null,
        changeExplanation: correctedFields.changeExplanation || '',
        templateId: selectedTemplateId || null,
        dynamicItems: correctedFields.dynamicItems || [],
        customColumns: ['Component Number', 'Description', 'Quantity', 'Unit of Measure'],
        components: finalComponents
      }

      const response = await bomAPI.createBom(submitData)

      if (response.success) {
        setCreatedBomId(response.data?.requestId || response.data?.id)
        
        // Confirm autofill session
        if (sessionId) {
          try {
            await fetch('/api/enhanced-upload/confirm-autofill', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId: sessionId,
                domain: 'BOM',
                recordId: response.data?.id,
                userModifications: submitData
              })
            })
          } catch (cErr) {
            console.error('Failed to confirm autofill session:', cErr)
          }
        }
        
        setPhase(PHASE_SUCCESS)
      } else {
        throw new Error(response.message || 'Failed to create BOM')
      }
    } catch (err) {
      setError('Error creating BOM: ' + err.message)
      // Do not navigate to error phase; let user see the error in the review phase and choose to skip manually
    } finally {
      setConfirming(false)
    }
  }

  const handleProceedManually = () => {
    resetForm()
    navigate('/bom/create')
  }

  const handleReUpload = () => {
    setPhase(PHASE_UPLOAD)
    setError('')
    setReviewFields([])
    setFileName('')
    setUploadProgress(0)
  }

  // ── Utility ──
  const renderValue = (val) => {
    if (Array.isArray(val)) {
      if (val.length === 0) return <span className="italic text-gray-400">—</span>
      
      // Check if array of objects (like dynamicItems)
      if (typeof val[0] === 'object' && val[0] !== null) {
        const keys = Object.keys(val[0]).filter(k => k !== '_id')
        return (
          <div className="overflow-x-auto max-w-sm rounded border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-xs">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 py-1 text-left text-gray-500 font-semibold w-8">#</th>
                  {keys.map(k => (
                    <th key={k} className="px-2 py-1 text-left text-gray-500 font-semibold">{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {val.map((item, i) => (
                  <tr key={i}>
                    <td className="px-2 py-1 text-gray-400">{i + 1}</td>
                    {keys.map(k => (
                      <td key={k} className="px-2 py-1 text-gray-700 whitespace-nowrap">
                        {String(item[k] || '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
      return val.join(', ')
    }
    
    if (typeof val === 'object' && val !== null) {
      return JSON.stringify(val)
    }
    
    return val || <span className="italic text-gray-400">—</span>
  }

  const formatFieldLabel = (name) => {
    return name
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, s => s.toUpperCase())
      .trim()
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'valid':   return <CheckCircle size={16} className="text-green-500" />
      case 'warning': return <AlertTriangle size={16} className="text-amber-500" />
      case 'error':   return <XCircle size={16} className="text-red-500" />
      default:        return null
    }
  }

  const getStatusBg = (status) => {
    switch (status) {
      case 'valid':   return 'bg-green-50 border-green-200'
      case 'warning': return 'bg-amber-50 border-amber-200'
      case 'error':   return 'bg-red-50 border-red-200'
      default:        return 'bg-gray-50 border-gray-200'
    }
  }

  const hasErrors = reviewFields.some(f => f.status === 'error')
  const validCount = reviewFields.filter(f => f.status === 'valid').length
  const warningCount = reviewFields.filter(f => f.status === 'warning').length
  const errorCount = reviewFields.filter(f => f.status === 'error').length

  // ═══════════════════════════════════════════
  //  RENDER
  // ═══════════════════════════════════════════
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upload BOM</h1>
          <p className="text-gray-500 text-sm mt-1">
            Upload a PDF document → Review extracted data → Create Change Request
          </p>
        </div>

        {isReadOnly && (
          <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
            <AlertTriangle size={18} className="flex-shrink-0" />
            You have Read Only access. You can view the form but cannot submit a change request.
          </div>
        )}

        {/* ─── PHASE: UPLOAD ─── */}
        {phase === PHASE_UPLOAD && (
          <div className="space-y-6">
            {/* Template Selection */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-blue-900 mb-1">BOM Template (Optional)</h2>
              <p className="text-blue-700 text-sm mb-4">
                Select a template to automatically map the columns of your uploaded file to the template fields.
              </p>
              
              {isLoadingTemplates ? (
                <div className="flex items-center gap-2 text-blue-600 text-sm">
                  <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full" />
                  Loading templates...
                </div>
              ) : (
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full max-w-md px-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
                >
                  <option value="">-- No Template (Default Extraction) --</option>
                  {activeTemplates.map(t => (
                    <option key={t.id} value={t.id}>{t.templateName}</option>
                  ))}
                </select>
              )}

              {/* Template Columns Preview */}
              {selectedTemplateId && (() => {
                const template = activeTemplates.find(t => String(t.id) === String(selectedTemplateId))
                if (template && template.fields && template.fields.length > 0) {
                  return (
                    <div className="mt-6 pt-4 border-t border-blue-200">
                      <h3 className="text-sm font-bold text-blue-900 mb-2 flex items-center gap-2">
                        Template Columns Preview
                      </h3>
                      <p className="text-xs text-blue-700 mb-3">
                        When you upload a document, the rows will be automatically extracted into these columns.
                      </p>
                      <div className="overflow-x-auto bg-white rounded border border-blue-200 shadow-sm">
                        <table className="min-w-full divide-y divide-blue-100 text-xs">
                          <thead className="bg-blue-50">
                            <tr>
                              <th className="px-3 py-2 text-left font-bold text-blue-800 w-10">#</th>
                              {template.fields.map(f => (
                                <th key={f.id} className="px-3 py-2 text-left font-bold text-blue-800 whitespace-nowrap">
                                  {f.fieldName}
                                  {f.isRequired && <span className="text-red-500 ml-1">*</span>}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="px-3 py-3 text-gray-400 font-mono">1</td>
                              <td colSpan={template.fields.length} className="px-3 py-3 text-gray-400 italic text-center bg-gray-50/50">
                                Upload a file below to populate...
                              </td>
                            </tr>
                            <tr>
                              <td className="px-3 py-3 text-gray-400 font-mono">2</td>
                              <td colSpan={template.fields.length} className="px-3 py-3 text-gray-400 italic text-center bg-gray-50/50">
                                ...
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                }
                return null
              })()}
            </div>

            {/* Upload Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <h2 className="text-lg font-bold text-gray-900 mb-2">Upload Document</h2>
              <p className="text-gray-500 text-sm mb-6">
                The system will parse your document and extract BOM data automatically when possible.
              </p>

              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
                  <XCircle size={18} />
                  {error}
                </div>
              )}

              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
                  dragActive
                    ? 'border-red-500 bg-red-50 scale-[1.01]'
                    : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }`}
                onDragEnter={(e) => { e.preventDefault(); setDragActive(true) }}
                onDragLeave={(e) => { e.preventDefault(); setDragActive(false) }}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
                onDrop={handleFileDrop}
              >
                {uploading ? (
                  <div className="space-y-4">
                    <div className="animate-pulse">
                      <File size={48} className="mx-auto text-red-400" />
                    </div>
                    <p className="font-semibold text-gray-700">{fileName}</p>
                    <div className="max-w-xs mx-auto">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-600 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        {uploadProgress < 90 ? 'Uploading & parsing...' : 'Finalizing...'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload size={48} className="mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-700 font-semibold mb-1">
                      Drag and drop your document here, or{' '}
                      <button
                        onClick={() => !isReadOnly && fileInputRef.current?.click()}
                        disabled={isReadOnly}
                        className={`font-bold hover:underline ${isReadOnly ? 'text-gray-400 cursor-not-allowed' : 'text-red-600'}`}
                        title={isReadOnly ? "You have read-only access" : ""}
                      >
                        browse to select a file
                      </button>
                    </p>
                    <p className="text-gray-400 text-sm">PDF, Excel, CSV • Max 25MB</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.csv,.xlsx,.xls"
                      onChange={handleFileInput}
                      className="hidden"
                      disabled={isReadOnly}
                    />
                  </>
                )}
              </div>
            </div>

            {/* Manual Entry Option */}
            <div className="text-center">
              <button
                onClick={handleProceedManually}
                className="text-sm text-gray-500 hover:text-red-600 transition-colors"
              >
                Or skip upload and <span className="font-semibold underline">create BOM manually</span>
              </button>
            </div>
          </div>
        )}

        {/* ─── PHASE: OCR REVIEW GRID ─── */}
        {phase === PHASE_REVIEW && (
          <div className="space-y-6">
            {/* Summary Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Review Extracted Data</h2>
                  <p className="text-gray-500 text-sm">
                    Verify and correct the OCR-extracted values before proceeding to the wizard.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 font-medium">
                    📄 {fileName}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-medium">
                    {Math.round(ocrConfidence * 100)}% confidence
                  </span>
                </div>
              </div>

              {/* Status Counts */}
              <div className="flex gap-4">
                <div className="flex items-center gap-1.5 text-sm">
                  <CheckCircle size={16} className="text-green-500" />
                  <span className="text-green-700 font-medium">{validCount} Valid</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm">
                  <AlertTriangle size={16} className="text-amber-500" />
                  <span className="text-amber-700 font-medium">{warningCount} Needs Review</span>
                </div>
                {errorCount > 0 && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <XCircle size={16} className="text-red-500" />
                    <span className="text-red-700 font-medium">{errorCount} Invalid</span>
                  </div>
                )}
              </div>
            </div>

            {/* Review Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-xs font-bold uppercase tracking-wide">
                    <th className="px-6 py-3 text-left">Field</th>
                    <th className="px-6 py-3 text-left">OCR Value</th>
                    <th className="px-6 py-3 text-left">Confidence</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Corrected Value</th>
                    <th className="px-6 py-3 text-left w-20">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reviewFields.map((field, idx) => (
                    <tr key={field.fieldName} className={`transition-colors ${getStatusBg(field.status)}`}>
                      <td className="px-6 py-4 font-semibold text-gray-900">{field.label}</td>
                      <td className="px-6 py-4 text-gray-500 font-mono text-xs">
                        {renderValue(field.extractedValue)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                field.confidence >= 0.85 ? 'bg-green-500' :
                                field.confidence >= 0.6 ? 'bg-amber-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${field.confidence * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">{Math.round(field.confidence * 100)}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          {getStatusIcon(field.status)}
                          {field.suggestion && (
                            <span className="text-xs text-gray-500">{field.suggestion}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {field.editing ? (
                          field.fieldName === 'materialNumber' ? (
                            <MaterialSelector
                              materials={materialsList}
                              currentValue={typeof field.currentValue === 'string' ? field.currentValue : ''}
                              onSelect={(mat) => selectMaterialForField(idx, mat)}
                              onManualChange={(val) => updateFieldValue(idx, val)}
                              onCancel={() => toggleEditing(idx)}
                            />
                          ) : (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                defaultValue={typeof field.currentValue === 'string' ? field.currentValue : ''}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') updateFieldValue(idx, e.target.value)
                                  if (e.key === 'Escape') toggleEditing(idx)
                                }}
                                autoFocus
                                className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:outline-none w-full"
                              />
                              <button
                                onClick={(e) => {
                                  const input = e.target.closest('td').querySelector('input')
                                  updateFieldValue(idx, input?.value || '')
                                }}
                                className="px-2 py-1 bg-amber-600 text-white rounded text-xs font-medium hover:bg-amber-700"
                              >
                                OK
                              </button>
                            </div>
                          )
                        ) : (
                          <span className={`font-medium ${field.status === 'error' ? 'text-red-700' : 'text-gray-900'}`}>
                            {renderValue(field.currentValue)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {!field.editing && (
                          <button
                            onClick={() => toggleEditing(idx)}
                            className={`p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors`}
                            title="Edit value"
                          >
                            <Edit3 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {reviewFields.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <File size={40} className="mx-auto mb-3" />
                  <p>No fields were extracted from this document.</p>
                </div>
              )}
            </div>

            {/* Dynamic Items Spreadsheet View */}
            {extractedDynamicItems && extractedDynamicItems.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
                  <h3 className="text-sm font-bold text-gray-900">Extracted Template Rows</h3>
                  <p className="text-xs text-gray-500">The following rows were automatically mapped from your document to the selected template.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-blue-50/30">
                      <tr>
                        <th className="px-6 py-3 text-left font-bold text-blue-800 text-xs uppercase tracking-wider w-12">#</th>
                        {Object.keys(extractedDynamicItems[0]).filter(k => k !== '_id').map(key => (
                          <th key={key} className="px-6 py-3 text-left font-bold text-blue-800 text-xs uppercase tracking-wider whitespace-nowrap">
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {extractedDynamicItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 text-gray-400 font-mono text-xs">{idx + 1}</td>
                          {Object.keys(extractedDynamicItems[0]).filter(k => k !== '_id').map(key => (
                            <td key={key} className="px-6 py-4 text-gray-800 whitespace-nowrap">
                              {item[key] || <span className="text-gray-300 italic">Empty</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={handleReUpload}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors"
              >
                <RotateCcw size={16} />
                Re-upload
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleProceedManually}
                  className="px-4 py-2.5 text-gray-600 hover:text-gray-900 font-medium text-sm transition-colors"
                >
                  Skip & enter manually
                </button>
                <button
                  onClick={handleConfirmAndProceed}
                  disabled={confirming || isReadOnly}
                  title={isReadOnly ? "You have read-only access" : ""}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-sm text-white transition-colors ${
                    (confirming || isReadOnly)
                      ? 'bg-gray-400 cursor-not-allowed'
                      : hasErrors
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {confirming ? 'Processing...' : hasErrors ? 'Proceed with Warnings' : 'Confirm & Create BOM'}
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── PHASE: ERROR ─── */}
        {phase === PHASE_ERROR && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <XCircle size={48} className="mx-auto mb-4 text-red-400" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Upload Failed</h2>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">{error}</p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={handleReUpload}
                className="flex items-center gap-2 px-6 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-semibold text-sm transition-colors"
              >
                <RotateCcw size={16} />
                Try Again
              </button>
              <button
                onClick={handleProceedManually}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors"
              >
                Create BOM Manually
              </button>
            </div>
          </div>
        )}

        {/* ─── PHASE: SUCCESS ─── */}
        {phase === PHASE_SUCCESS && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <CheckCircle size={56} className="mx-auto mb-4 text-green-500" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">BOM Upload Successful!</h2>
            <p className="text-gray-500 mb-6">
              Your BOM change request has been created successfully.
            </p>
            
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 inline-block mb-8">
              <span className="text-sm text-gray-500 block mb-1">Request ID</span>
              <span className="text-xl font-bold text-gray-900">{createdBomId}</span>
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                onClick={handleReUpload}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors"
              >
                Upload Another BOM
              </button>
              <button
                onClick={() => navigate('/bom/list')}
                className="px-6 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-semibold text-sm transition-colors"
              >
                View BOM List
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Material Selector Sub-component ───
function MaterialSelector({ materials, currentValue, onSelect, onManualChange, onCancel }) {
  const [search, setSearch] = useState(currentValue || '')
  const filtered = materials.filter(m =>
    (m.materialCode && m.materialCode.toLowerCase().includes(search.toLowerCase())) ||
    (m.materialName && m.materialName.toLowerCase().includes(search.toLowerCase()))
  ).slice(0, 8)

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onManualChange(search)
              if (e.key === 'Escape') onCancel()
            }}
            placeholder="Search materials..."
            autoFocus
            className="pl-7 pr-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:outline-none w-full"
          />
        </div>
        <button
          onClick={onCancel}
          className="px-2 py-1 border border-gray-300 text-gray-500 rounded text-xs hover:bg-gray-50"
        >
          ✕
        </button>
      </div>
      {search.length > 0 && filtered.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
          {filtered.map(mat => (
            <button
              key={mat.id}
              onClick={() => onSelect(mat)}
              className="w-full text-left px-3 py-2 hover:bg-red-50 text-sm border-b border-gray-50 last:border-0"
            >
              <span className="font-semibold text-gray-900">{mat.materialCode}</span>
              <span className="text-gray-500 ml-2">{mat.materialName}</span>
            </button>
          ))}
        </div>
      )}
      {search.length > 0 && filtered.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 p-3 text-center text-sm text-gray-500">
          No materials found. Press Enter to use "{search}" as-is.
        </div>
      )}
    </div>
  )
}
