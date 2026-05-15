const API_BASE = '/api/bom/uploads'

export const bomUploadAPI = {
  // Create upload request
  createUploadRequest: async (description, requestedBy) => {
    const response = await fetch(`${API_BASE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ description, requestedBy })
    })
    if (!response.ok) throw new Error('Failed to create upload request')
    return response.json()
  },

  // Get all upload requests
  getAllUploadRequests: async () => {
    const response = await fetch(`${API_BASE}`)
    if (!response.ok) throw new Error('Failed to fetch upload requests')
    return response.json()
  },

  // Get upload requests by status
  getUploadRequestsByStatus: async (status) => {
    const response = await fetch(`${API_BASE}/status/${status}`)
    if (!response.ok) throw new Error(`Failed to fetch ${status} upload requests`)
    return response.json()
  },

  // Get pending upload requests (convenience method)
  getPendingUploadRequests: async () => {
    const response = await fetch(`${API_BASE}/pending`)
    if (!response.ok) throw new Error('Failed to fetch pending upload requests')
    return response.json()
  },

  // Get upload request details with files
  getUploadRequestDetails: async (id) => {
    const response = await fetch(`${API_BASE}/${id}`)
    if (!response.ok) throw new Error('Failed to fetch upload request details')
    return response.json()
  },

  // Upload file to request
  uploadFile: async (uploadRequestId, file, uploadedBy) => {
    const formData = new FormData()
    formData.append('file', file)
    if (uploadedBy) formData.append('uploadedBy', uploadedBy)

    const response = await fetch(`${API_BASE}/${uploadRequestId}/files`, {
      method: 'POST',
      body: formData
    })
    if (!response.ok) throw new Error('Failed to upload file')
    return response.json()
  },

  // Get files for a specific upload request
  getFilesByUploadRequest: async (uploadRequestId) => {
    const response = await fetch(`${API_BASE}/${uploadRequestId}/files`)
    if (!response.ok) throw new Error('Failed to fetch uploaded files')
    return response.json()
  },

  // Get all uploaded files
  getAllUploadedFiles: async () => {
    const response = await fetch(`${API_BASE}/all-files`)
    if (!response.ok) throw new Error('Failed to fetch all uploaded files')
    return response.json()
  },

  // Approve upload request
  approveUploadRequest: async (id, approvalNotes) => {
    const response = await fetch(`${API_BASE}/${id}/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ approvalNotes: approvalNotes || '' })
    })
    if (!response.ok) throw new Error('Failed to approve upload request')
    return response.json()
  },

  // Reject upload request
  rejectUploadRequest: async (id, rejectionNotes) => {
    const response = await fetch(`${API_BASE}/${id}/reject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ rejectionNotes: rejectionNotes || '' })
    })
    if (!response.ok) throw new Error('Failed to reject upload request')
    return response.json()
  }
}
