const API_BASE = '/api'

export const workflowAPI = {
  getPendingApprovals: async () => {
    const response = await fetch(`${API_BASE}/workflow/pending-approvals`)
    if (!response.ok) throw new Error('Failed to fetch pending approvals')
    return response.json()
  },

  getCompletedRequests: async () => {
    const response = await fetch(`${API_BASE}/workflow/completed-requests`)
    if (!response.ok) throw new Error('Failed to fetch completed requests')
    return response.json()
  },

  getChangeDocuments: async () => {
    const response = await fetch(`${API_BASE}/workflow/change-documents`)
    if (!response.ok) throw new Error('Failed to fetch change documents')
    return response.json()
  }
}
