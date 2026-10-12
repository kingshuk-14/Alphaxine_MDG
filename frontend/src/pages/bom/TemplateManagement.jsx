import React, { useState, useEffect, useRef, useContext } from 'react'
import { templateAPI } from '../../utils/templateAPI'
import { Plus, Edit2, Trash2, CheckCircle, XCircle, Search, LayoutTemplate, Scan, Loader2, AlertTriangle } from 'lucide-react'
// Tesseract is loaded dynamically on demand
import { AuthContext } from '../../context/AuthContext'

export default function TemplateManagement() {
  const [templates, setTemplates] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // OCR State
  const fileInputRef = useRef(null)
  const [isOcrProcessing, setIsOcrProcessing] = useState(false)
  const [ocrProgress, setOcrProgress] = useState(0)

  // Form State
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    templateName: '',
    description: '',
    isActive: true,
    fields: []
  })

  const { user, permissions } = useContext(AuthContext)
  const isReadOnly = user?.role !== 'SUPER_ADMIN' && permissions?.['BOM Templates'] === 'READ_ONLY'

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    setIsLoading(true)
    try {
      const response = await templateAPI.getTemplates()
      setTemplates(response.data || [])
      setError(null)
    } catch (err) {
      setError('Failed to fetch templates.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenModal = (template = null) => {
    if (template) {
      setEditingId(template.id)
      setFormData({
        templateName: template.templateName,
        description: template.description || '',
        fields: template.fields.map(f => ({ ...f, id: f.id || Date.now() + Math.random() })) // Ensure unique UI keys
      })
    } else {
      setEditingId(null)
      setFormData({
        templateName: '',
        description: '',
        fields: []
      })
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingId(null)
  }

  const handleAddField = () => {
    setFormData(prev => ({
      ...prev,
      fields: [...prev.fields, { id: Date.now(), fieldName: '', dataType: 'STRING', isRequired: false }]
    }))
  }

  const handleRemoveField = (id) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.filter(f => f.id !== id)
    }))
  }

  const handleFieldChange = (id, key, value) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.map(f => f.id === id ? { ...f, [key]: value } : f)
    }))
  }

  const handleOcrClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleOcrUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setIsOcrProcessing(true)
    setOcrProgress(0)

    try {
      const fileType = file.type
      const fileName = file.name.toLowerCase()

      // If it's an image, process with Tesseract locally
      if (fileType.startsWith('image/')) {
        const TesseractModule = await import('tesseract.js')
        const Tesseract = TesseractModule.default || TesseractModule
        const result = await Tesseract.recognize(
          file,
          'eng',
          {
            logger: m => {
              if (m.status === 'recognizing text') {
                setOcrProgress(Math.floor(m.progress * 100))
              }
            }
          }
        )

        const text = result.data.text
        const lines = text.split('\n')
        const newFields = []
        
        // Common keywords likely to be fields in a BOM/Invoice context
        const commonKeywords = ['qty', 'quantity', 'description', 'material', 'price', 'cost', 'unit', 'amount', 'total', 'subtotal', 'tax', 'date', 'invoice', 'order', 'supplier', 'vendor', 'name', 'part', 'item', 'number']

        const addFieldIfNotExists = (fieldName) => {
          fieldName = fieldName.replace(/\s+/g, ' ').trim()
          const isDuplicateNew = newFields.some(f => f.fieldName.toLowerCase() === fieldName.toLowerCase())
          const isDuplicateExisting = formData.fields.some(f => f.fieldName.toLowerCase() === fieldName.toLowerCase())
          
          if (!isDuplicateNew && !isDuplicateExisting) {
            const lowerName = fieldName.toLowerCase()
            let dataType = 'STRING'
            if (lowerName.includes('date')) dataType = 'DATE'
            else if (['qty', 'quantity', 'number', 'count', '#'].some(k => lowerName.includes(k))) dataType = 'INTEGER'
            else if (['price', 'cost', 'amount', 'total', 'tax', 'subtotal'].some(k => lowerName.includes(k))) dataType = 'DECIMAL'

            newFields.push({
              id: Date.now() + Math.random(),
              fieldName: fieldName,
              dataType: dataType,
              isRequired: false
            })
          }
        }

        lines.forEach(line => {
          line = line.trim()
          if (!line || line.length < 3) return
          
          // TABLE HEADER DETECTION: Tesseract often separates columns with multiple spaces, tabs, or pipes
          let potentialColumns = line.split(/ {2,}|\t|\|/)
          
          // If Tesseract only used single spaces, but there are many words, let's check if it's a dense header row
          if (potentialColumns.length < 3) {
            const singleSpaceWords = line.split(' ')
            const keywordCount = singleSpaceWords.filter(w => commonKeywords.some(kw => w.toLowerCase().includes(kw))).length
            // If we have 3 or more recognizable keywords in one line, treat each word as a column
            if (keywordCount >= 3) {
              potentialColumns = singleSpaceWords
            }
          }

          if (potentialColumns.length >= 3) {
            potentialColumns.forEach(col => {
              col = col.trim().replace(/[^A-Za-z0-9\s\/\(\)\.-_]/g, '')
              if (col.length > 2 && col.length < 35) {
                addFieldIfNotExists(col)
              }
            })
            return
          }

          let fieldName = null;

          // Pattern 1: Explicit labels ending with colon or dash (e.g., "Invoice Number:", "Part -")
          const explicitMatch = line.match(/^([A-Za-z0-9\s/]+)[:\-]/i)
          if (explicitMatch && explicitMatch[1].trim().length > 2) {
            fieldName = explicitMatch[1].trim()
          } 
          // Pattern 2: Title Case phrases (1-4 words) that look like headers (e.g. "Unit Price")
          else if (line.split(/\s+/).length <= 4 && /^[A-Z][A-Za-z]*(\s+[A-Z][A-Za-z]*)*$/.test(line)) {
            fieldName = line.trim()
          }
          // Pattern 3: Contains common keywords and is relatively short
          else {
            const lowerLine = line.toLowerCase();
            // Check if it's a short line that contains a keyword
            if (line.length < 30 && commonKeywords.some(kw => lowerLine.includes(kw))) {
               // Strip off random trailing characters like dots or commas
               fieldName = line.replace(/[^A-Za-z0-9\s]$/, '').trim()
            }
          }

          if (fieldName && fieldName.length > 2 && fieldName.length < 35) {
             addFieldIfNotExists(fieldName)
          }


        })

        if (newFields.length > 0) {
          setFormData(prev => ({
            ...prev,
            fields: [...prev.fields, ...newFields]
          }))
          // Slight delay for UI update
          setTimeout(() => alert(`Successfully extracted ${newFields.length} fields from the image!`), 100)
        } else {
          alert('Could not find any clear field labels in the image. Try adding them manually.')
        }

      } else if (fileName.endsWith('.pdf') || fileName.endsWith('.xls') || fileName.endsWith('.xlsx') || fileName.endsWith('.csv')) {
        // Send PDF and Excel to backend for extraction
        setOcrProgress(50) // Just to show some progress
        const response = await templateAPI.extractFields(file)
        
        if (response.success && response.data && response.data.length > 0) {
          const newFields = []
          
          response.data.forEach(field => {
            const isDuplicateExisting = formData.fields.some(f => f.fieldName.toLowerCase() === field.fieldName.toLowerCase())
            if (!isDuplicateExisting) {
              newFields.push({
                id: Date.now() + Math.random(),
                fieldName: field.fieldName,
                dataType: field.dataType,
                isRequired: field.isRequired || false
              })
            }
          })

          if (newFields.length > 0) {
            setFormData(prev => ({
              ...prev,
              fields: [...prev.fields, ...newFields]
            }))
            setTimeout(() => alert(`Successfully extracted ${newFields.length} fields from the document!`), 100)
          } else {
            alert('No new fields found or all fields already exist in the template.')
          }
        } else {
          alert('Could not find any clear field labels in the document.')
        }
      } else {
        alert('Unsupported file type. Please upload an image, PDF, or Excel file.')
      }

    } catch (err) {
      console.error('Extraction Error:', err)
      alert('Failed to process file: ' + (err.message || 'Unknown error'))
    } finally {
      setIsOcrProcessing(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        templateName: formData.templateName,
        description: formData.description,
        fields: formData.fields.map(f => ({
          id: f.id && typeof f.id === 'number' && f.id > 1000000000000 ? null : f.id, // Only send valid DB IDs (ignore Date.now() temp IDs)
          fieldName: f.fieldName,
          dataType: f.dataType,
          isRequired: f.isRequired
        }))
      }

      if (editingId) {
        await templateAPI.updateTemplate(editingId, payload)
      } else {
        await templateAPI.createTemplate(payload)
      }
      
      handleCloseModal()
      fetchTemplates()
    } catch (err) {
      alert(err.message || 'Failed to save template')
    }
  }

  const handleToggleStatus = async (id, currentStatus) => {
    if (currentStatus === 'INACTIVE') {
      alert('Activating is not natively supported in this demo without PUT, but you get the idea!')
      return
    }
    if (window.confirm('Are you sure you want to deactivate this template? It will no longer be available for new BOMs.')) {
      try {
        await templateAPI.deleteTemplate(id)
        fetchTemplates()
      } catch (err) {
        alert('Failed to deactivate template')
      }
    }
  }

  const filteredTemplates = templates.filter(t => 
    t.templateName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <LayoutTemplate size={28} className="text-red-600" />
              BOM Template Management
            </h1>
            <p className="text-gray-500 mt-1">Create and manage dynamic extraction templates.</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            disabled={isReadOnly}
            title={isReadOnly ? "You have read-only access" : ""}
            className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg font-medium shadow-sm transition-colors ${
              isReadOnly ? 'bg-gray-400 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            <Plus size={18} />
            Create Template
          </button>
        </div>

        {isReadOnly && (
          <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
            <AlertTriangle size={18} className="flex-shrink-0" />
            You have Read Only access. You can view the templates but cannot modify or create them.
          </div>
        )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex items-center gap-3">
        <Search className="text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search templates..."
          className="flex-1 outline-none text-gray-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Templates Grid */}
      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Loading templates...</div>
      ) : error ? (
        <div className="text-center py-12 text-red-500 bg-red-50 rounded-xl">{error}</div>
      ) : filteredTemplates.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200 border-dashed">
          No templates found. Create one to get started!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map(template => (
            <div key={template.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-gray-900 text-lg truncate pr-2" title={template.templateName}>
                    {template.templateName}
                  </h3>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    template.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {template.status}
                  </span>
                </div>
                <p className="text-gray-500 text-sm h-10 overflow-hidden line-clamp-2 mb-4">
                  {template.description || 'No description provided.'}
                </p>
                <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-sm text-gray-600">
                  <span className="font-medium bg-gray-50 px-2 py-1 rounded">
                    {template.fields?.length || 0} fields
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => handleOpenModal(template)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Edit Template">
                      <Edit2 size={16} />
                    </button>
                    {template.status === 'ACTIVE' && (
                      <button 
                        onClick={() => handleToggleStatus(template.id, template.status)} 
                        disabled={isReadOnly}
                        className={`p-1.5 rounded-lg transition-colors ${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:bg-red-50'}`} 
                        title={isReadOnly ? "Read-only access" : "Deactivate Template"}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900">
                {editingId ? 'Edit Template' : 'Create New Template'}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-700 transition-colors">
                <XCircle size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                
                {/* Meta Info */}
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Template Name *</label>
                    <input
                      type="text"
                      required
                      disabled={isReadOnly}
                      value={formData.templateName}
                      onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g. PCB Assembly Standard"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description}
                      disabled={isReadOnly}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="Describe what this template is used for..."
                      rows="2"
                    />
                  </div>
                </div>

                {/* Fields Builder */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-bold text-gray-800">Dynamic Fields</h3>
                    {!isReadOnly && (
                      <div className="flex items-center gap-2">
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleOcrUpload} 
                          accept="image/*,.pdf,.xls,.xlsx,.csv" 
                          className="hidden" 
                        />
                        <button
                          type="button"
                          onClick={handleOcrClick}
                          disabled={isOcrProcessing}
                          className={`text-sm font-semibold py-1.5 px-3 rounded-lg flex items-center gap-2 transition-colors ${
                            isOcrProcessing 
                              ? 'bg-blue-100 text-blue-600 cursor-not-allowed'
                              : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {isOcrProcessing ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              Scanning ({ocrProgress}%)...
                            </>
                          ) : (
                            <>
                              <Scan size={14} /> Auto-Generate
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleAddField}
                          className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1 transition-colors"
                        >
                          <Plus size={14} /> Add Field
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {formData.fields.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 border border-gray-200 border-dashed rounded-xl text-gray-500 text-sm">
                      No custom fields added yet. {isReadOnly ? "" : 'Click "Add Field" to begin building your schema.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {formData.fields.map((field, index) => (
                        <div key={field.id} className="flex items-start gap-3 bg-white border border-gray-200 p-3 rounded-xl shadow-sm group">
                          <div className="mt-2 text-gray-400 font-bold w-6 text-center">{index + 1}.</div>
                          
                          <div className="flex-1 grid grid-cols-12 gap-3">
                            <div className="col-span-5">
                              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Field Name</label>
                              <input
                                type="text"
                                required
                                disabled={isReadOnly}
                                value={field.fieldName}
                                onChange={(e) => handleFieldChange(field.id, 'fieldName', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="e.g. Supplier Code"
                              />
                            </div>
                            
                            <div className="col-span-4">
                              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Data Type</label>
                              <select
                                value={field.dataType}
                                disabled={isReadOnly}
                                onChange={(e) => handleFieldChange(field.id, 'dataType', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                              >
                                <option value="STRING">Text (String)</option>
                                <option value="INTEGER">Whole Number</option>
                                <option value="DECIMAL">Decimal Number</option>
                                <option value="DATE">Date</option>
                                <option value="BOOLEAN">Yes / No (Boolean)</option>
                              </select>
                            </div>
                            
                            <div className="col-span-3 flex items-center pt-6 px-2">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  disabled={isReadOnly}
                                  checked={field.isRequired}
                                  onChange={(e) => handleFieldChange(field.id, 'isRequired', e.target.checked)}
                                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                />
                                <span className="text-sm font-medium text-gray-700">Required</span>
                              </label>
                            </div>
                          </div>

                          {!isReadOnly && (
                            <button
                              type="button"
                              onClick={() => handleRemoveField(field.id)}
                              className="mt-6 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                              title="Remove Field"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
              
              {/* Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2 text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 font-medium rounded-lg transition-colors"
                >
                  {isReadOnly ? 'Close' : 'Cancel'}
                </button>
                {!isReadOnly && (
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-sm flex items-center gap-2"
                  >
                    <CheckCircle size={18} />
                    {editingId ? 'Save Changes' : 'Create Template'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
