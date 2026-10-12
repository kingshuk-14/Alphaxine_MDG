import React, { useState, useEffect, useContext } from 'react';
import { X, Check, CheckCircle2 } from 'lucide-react';
import { auditTrailAPI } from '../../utils/auditTrailAPI';
import { AuthContext } from '../../context/AuthContext';

export default function AuditTrailModal({ isOpen, onClose, requestId, requestTitle, requestSubtitle }) {
  const { user } = useContext(AuthContext);
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [auditData, setAuditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);

  useEffect(() => {
    if (isOpen && requestId) {
      fetchAuditTrail();
    }
  }, [isOpen, requestId]);

  const fetchAuditTrail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await auditTrailAPI.getAuditTrail(requestId);
      if (response.success) {
        setAuditData(response.data);
      } else {
        setError(response.message || 'Failed to fetch audit trail');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while fetching the audit trail');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      setIsSubmitting(true);
      const currentUser = user?.fullName || user?.username || 'System User';
      const response = await auditTrailAPI.addComment(requestId, newComment, currentUser);
      if (response.success) {
        setNewComment('');
        await fetchAuditTrail(); // Refresh to show new comment
      }
    } catch (err) {
      alert('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStage = async (newStage) => {
    try {
      setIsUpdatingStage(true);
      const response = await auditTrailAPI.updateStage(requestId, newStage);
      if (response.success) {
        await fetchAuditTrail(); // Refresh to show new stage
      }
    } catch (err) {
      alert('Failed to update stage');
    } finally {
      setIsUpdatingStage(false);
    }
  };

  if (!isOpen) return null;

  const STAGES = ['Draft & Submitted', 'Tech Review', 'Syncing'];

  const getStageIndex = (stage) => {
    // Fallbacks for older data
    if (stage === 'Draft' || stage === 'Draft & Submitted') return 0;
    if (stage === 'Governance' || stage === 'Tech Review') return 1;
    if (stage === 'ERP Sync' || stage === 'Syncing') return 2;
    return 0;
  };

  const renderStepper = () => {
    const currentStageIdx = auditData ? getStageIndex(auditData.currentStage) : 0;

    return (
      <div className="flex items-center justify-between relative mb-8 mt-6">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-0.5 bg-gray-200 z-0"></div>
        <div 
          className="absolute left-0 top-1/2 transform -translate-y-1/2 h-0.5 bg-[#27ae60] z-0 transition-all duration-500" 
          style={{ width: `${(Math.max(currentStageIdx, 0) / (STAGES.length - 1)) * 100}%` }}
        ></div>
        
        {STAGES.map((stage, index) => {
          const isCompleted = index < currentStageIdx || (index === currentStageIdx && auditData?.status === 'APPROVED');
          const isCurrent = index === currentStageIdx && auditData?.status !== 'APPROVED';
          
          return (
            <div key={stage} className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 bg-white transition-all duration-300
                ${isCompleted ? 'border-[#27ae60] bg-[#27ae60] text-white' : 
                  isCurrent ? 'border-[#2980b9] text-[#2980b9] shadow-[0_0_0_4px_rgba(41,128,185,0.2)]' : 
                  'border-gray-200 text-gray-400 bg-gray-100'}`}
              >
                {isCompleted ? <Check size={20} /> : <span className="font-bold">{index + 1}</span>}
              </div>
              <span className={`absolute top-12 text-xs font-semibold whitespace-nowrap
                ${isCurrent ? 'text-[#2980b9]' : isCompleted ? 'text-gray-700' : 'text-gray-400'}`}>
                {stage}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const dateStr = typeof dateString === 'string' && !dateString.endsWith('Z') && !dateString.match(/[+-]\d{2}:\d{2}$/) ? dateString + 'Z' : dateString;
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-start bg-white sticky top-0 z-20">
          <div>
            <h2 className="text-2xl font-bold text-[#1f2937]">{requestId}: {requestTitle || 'Request Update'}</h2>
            <p className="text-sm text-gray-500 mt-1 font-medium">{requestSubtitle}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 bg-white">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2980b9]"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
          ) : (
            <>
              {renderStepper()}

              {/* Delta Summary */}
              {auditData?.deltas && auditData.deltas.length > 0 && (
                <div className="mt-16 mb-10">
                  <h3 className="text-lg font-bold text-[#1a365d] mb-4">Delta Summary</h3>
                  <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-sm">
                      <thead className="bg-[#f8fafc] border-b border-gray-100">
                        <tr>
                          <th className="px-6 py-4 text-left font-bold text-[#475569]">Field / Component</th>
                          <th className="px-6 py-4 text-left font-bold text-[#475569]">Before</th>
                          <th className="px-6 py-4 text-left font-bold text-[#475569]">After</th>
                          <th className="px-6 py-4 text-left font-bold text-[#475569]">Impact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 bg-white">
                        {auditData.deltas.map((delta, idx) => (
                          <tr key={idx} className="hover:bg-[#f8fafc] transition-colors">
                            <td className="px-6 py-4 font-medium text-gray-800">{delta.fieldName}</td>
                            <td className="px-6 py-4 font-medium text-[#e74c3c]">{delta.beforeValue || 'None'}</td>
                            <td className="px-6 py-4 font-medium text-[#27ae60]">{delta.afterValue}</td>
                            <td className="px-6 py-4 font-medium text-[#d97706]">{delta.impact || 'Low Risk'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Discussion & Audit Trail */}
              <div className={auditData?.deltas?.length > 0 ? "" : "mt-16"}>
                <h3 className="text-lg font-bold text-[#1a365d] mb-6">Discussion & Audit Trail</h3>
                
                <div className="space-y-6 mb-8">
                  {auditData?.comments && auditData.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#e2e8f0] text-[#475569] flex items-center justify-center font-bold text-sm shrink-0">
                        {comment.authorInitials || comment.authorName?.substring(0, 2).toUpperCase() || 'SU'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-bold text-[#1f2937] text-sm">{comment.authorName}</span>
                          <span className="text-xs text-gray-400 font-medium">{formatDate(comment.createdAt)}</span>
                        </div>
                        <p className="text-[#475569] text-sm mt-1 leading-relaxed bg-[#f8fafc] p-3 rounded-tr-lg rounded-b-lg inline-block border border-gray-100">
                          {comment.commentText}
                        </p>
                      </div>
                    </div>
                  ))}
                  {(!auditData?.comments || auditData.comments.length === 0) && (
                    <p className="text-gray-500 text-sm italic text-center py-4 bg-gray-50 rounded-lg">No comments yet.</p>
                  )}
                </div>

                {/* Add Comment */}
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-full bg-[#2980b9] text-white flex items-center justify-center font-bold text-sm shrink-0">
                    ME
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <textarea 
                      className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2980b9] focus:border-transparent transition-all min-h-[100px] resize-y shadow-sm"
                      placeholder="Add a comment or observation..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    ></textarea>
                    <div className="flex justify-end">
                      <button 
                        onClick={handleAddComment}
                        disabled={!newComment.trim() || isSubmitting}
                        className="px-6 py-2 bg-[#2980b9] text-white font-semibold rounded-lg hover:bg-[#1f6392] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
                      >
                        {isSubmitting ? 'Posting...' : 'Post Comment'}
                      </button>
                    </div>
                  </div>
                </div>
                {/* Admin Actions */}
                {isSuperAdmin && (
                  <div className="mt-6 flex justify-end gap-3 pt-6 border-t border-gray-100">
                    {getStageIndex(auditData?.currentStage) === 0 && (
                      <button 
                        onClick={() => handleUpdateStage('Tech Review')}
                        disabled={isUpdatingStage}
                        className="px-6 py-2 bg-[#27ae60] text-white font-semibold rounded-lg hover:bg-[#219653] transition-colors disabled:opacity-50"
                      >
                        {isUpdatingStage ? 'Updating...' : 'Consider Draft and Review'}
                      </button>
                    )}
                    {getStageIndex(auditData?.currentStage) === 1 && (
                      <button 
                        onClick={() => handleUpdateStage('Syncing')}
                        disabled={isUpdatingStage}
                        className="px-6 py-2 bg-[#27ae60] text-white font-semibold rounded-lg hover:bg-[#219653] transition-colors disabled:opacity-50"
                      >
                        {isUpdatingStage ? 'Updating...' : 'Start Syncing'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
