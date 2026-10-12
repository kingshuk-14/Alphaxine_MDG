const API_BASE_URL = '/api/audit';

export const auditTrailAPI = {
  getAuditTrail: async (requestId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${requestId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch audit trail');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching audit trail:', error);
      throw error;
    }
  },

  addComment: async (requestId, commentText, authorName) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${requestId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ commentText, authorName }),
      });
      if (!response.ok) {
        throw new Error('Failed to add comment');
      }
      return await response.json();
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  updateStage: async (requestId, stage) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${requestId}/stage`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stage }),
      });
      if (!response.ok) {
        throw new Error('Failed to update stage');
      }
      return await response.json();
    } catch (error) {
      console.error('Error updating stage:', error);
      throw error;
    }
  }
};
