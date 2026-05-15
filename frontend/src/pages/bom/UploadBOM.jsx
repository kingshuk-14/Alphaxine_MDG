import React, { useState, useEffect, useRef } from 'react'
import { Upload, Download, File, Trash2, Eye, AlertCircle } from 'lucide-react'

export default function UploadBOM() {
  const [uploadRequest, setUploadRequest] = useState(null)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileInputRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)
  const [description, setDescription] = useState('')

  useEffect(() => {
    fetchAllUploadedFiles()
  }, [])

  const fetchAllUploadedFiles = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/bom/uploads/all-files')
      if (!response.ok) {
        // Database tables might not be initialized yet
        console.warn('BOM uploads API not ready:', response.status)
        setUploadedFiles([])
        return
      }
      const data = await response.json()
      if (data.success) {
        setUploadedFiles(data.data || [])
      }
    } catch (err) {
      console.warn('BOM uploads not available yet - database tables may not be initialized')
      setUploadedFiles([])
    } finally {
      setLoading(false)
    }
  }

  const createUploadRequest = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch('/api/bom/uploads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          description: description || 'BOM Upload Request',
          requestedBy: 'CurrentUser'
        })
      })
      
      if (!response.ok) {
        if (response.status === 500) {
          setError('Database not initialized. Please contact administrator to initialize BOM upload tables.')
          console.error('500 error - database tables may not exist')
        } else {
          setError('Error creating upload request: ' + response.statusText)
        }
        return
      }
      
      const data = await response.json()
      if (data.id) {
        setUploadRequest(data)
        setSuccess('Upload request created successfully')
      } else if (data.success === false) {
        setError(data.message || 'Failed to create upload request')
      }
    } catch (err) {
      setError('Error creating upload request: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFileDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0])
    }
  }

  const handleFileUpload = async (file) => {
    // If no upload request exists, create one first
    if (!uploadRequest) {
      try {
        setLoading(true)
        setError('')
        const response = await fetch('/api/bom/uploads', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            description: description || 'Direct File Upload',
            requestedBy: 'CurrentUser'
          })
        })
        
        if (!response.ok) {
          setError('Failed to create upload request. Please try again.')
          return
        }
        
        const data = await response.json()
        if (data.success === false) {
          setError(data.message || 'Failed to create upload request')
          return
        }
        
        if (!data.id && !data.data?.id) {
          setError('Invalid response from server')
          return
        }

        const requestId = data.id || data.data?.id
        await uploadFileToRequest(file, requestId)
      } catch (err) {
        setError('Error: ' + err.message)
      } finally {
        setLoading(false)
      }
      return
    }

    // If we have a request, upload directly
    await uploadFileToRequest(file, uploadRequest.id)
  }

  const uploadFileToRequest = async (file, requestId) => {
    if (!file.name.endsWith('.pdf')) {
      setError('Only PDF files are allowed')
      return
    }

    if (file.size > 10485760) { // 10MB
      setError('File size exceeds 10MB limit')
      return
    }

    try {
      setUploading(true)
      setError('')
      setSuccess('')

      const formData = new FormData()
      formData.append('file', file)
      formData.append('uploadedBy', 'CurrentUser')

      const response = await fetch(`/api/bom/uploads/${requestId}/files`, {
        method: 'POST',
        body: formData
      })

      const data = await response.json()
      if (data.success) {
        setSuccess('✓ File uploaded successfully!')
        fetchAllUploadedFiles()
        setUploadRequest(null)
        setDescription('')
      } else {
        setError(data.message || 'Upload failed')
      }
    } catch (err) {
      setError('Error uploading file: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const downloadTemplate = () => {
    // Create a sample template
    const content = 'BOM Template\nPart Number,Part Name,Description,Quantity,UOM\n'
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content))
    element.setAttribute('download', 'BOM-Template.csv')
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upload BOM</h1>
          <p className="text-gray-600 text-sm mt-2">Upload a BOM template and let the system automatically process your request</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}

        <div className="grid gap-6">
          {/* Download Template Section */}
          <div className="bg-white rounded-lg shadow p-6 border border-red-200">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Download template</h2>
            <p className="text-gray-600 text-sm mb-6">Download the BOM template file to ensure your data is in the correct format</p>
            <button
              onClick={downloadTemplate}
              className="inline-flex items-center gap-2 px-4 py-3 border-2 border-red-600 text-red-600 rounded-lg hover:bg-red-50 font-semibold transition-colors"
            >
              <Download size={20} />
              Download BOM template
            </button>
          </div>

          {/* Upload Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Upload PDF File</h2>
            <p className="text-gray-600 text-sm mb-6">Select and upload a PDF file. It will be submitted for approval and stored in Redmine.</p>

            <div className="mb-6 space-y-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description (Optional)</label>
                <input
                  type="text"
                  placeholder="Enter description for this upload"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
            </div>

            <div
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                dragActive ? 'border-red-600 bg-red-50' : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={() => setDragActive(true)}
              onDragLeave={() => setDragActive(false)}
              onDragOver={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              onDrop={handleFileDrop}
            >
              <Upload size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-gray-700 font-semibold mb-1">
                Drag and drop your PDF here, or{' '}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-red-600 font-bold hover:underline"
                  disabled={uploading}
                >
                  browse to select a file
                </button>
              </p>
              <p className="text-gray-500 text-sm">Supported format: PDF | Maximum file size: 10MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileInput}
                disabled={uploading}
                className="hidden"
              />
            </div>

            {uploading && (
              <div className="mt-6 flex items-center justify-center gap-3 text-gray-600">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-b-2 border-red-600"></div>
                <span className="font-semibold">Uploading file...</span>
              </div>
            )}
          </div>

          {/* Uploaded Files List */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Uploaded PDFs</h2>
            
            {loading ? (
              <div className="text-center py-12 text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-2"></div>
                Loading files...
              </div>
            ) : uploadedFiles.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <File size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">No uploaded files yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr className="text-gray-600 text-xs font-bold uppercase">
                      <th className="px-6 py-3">File Name</th>
                      <th className="px-6 py-3">File Size</th>
                      <th className="px-6 py-3">Uploaded By</th>
                      <th className="px-6 py-3">Uploaded On</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {uploadedFiles.map((file) => (
                      <tr key={file.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <File size={16} className="text-red-600" />
                            <span className="font-semibold text-gray-900">{file.fileName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {(file.fileSize / 1024).toFixed(2)} KB
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {file.uploadedBy}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(file.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-md">
                            Stored in Redmine
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <a
                              href={file.redmineUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="View in Redmine"
                            >
                              <Eye size={16} />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

