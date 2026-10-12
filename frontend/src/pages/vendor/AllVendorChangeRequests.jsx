import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { vendorAPI } from '../../utils/vendorAPI';
import { Eye, CheckCircle, XCircle, AlertCircle, Clock, AlertTriangle } from 'lucide-react';
import AuditTrailTab from '../../components/workflow/AuditTrailTab';

export default function AllVendorChangeRequests() {
  const { user, permissions } = useContext(AuthContext);
  const hasUseAccess = user?.role === 'SUPER_ADMIN' || permissions['Vendor Requests All'] === 'USE';
  const isReadOnly = !hasUseAccess;
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [activeTab, setActiveTab] = useState('DETAILS');

  const handleView = (req) => {
    setSelectedRequest(req);
    setActiveTab('DETAILS');
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await vendorAPI.getAllChangeRequests();
      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, status) => {
    try {
      await vendorAPI.updateStatus(id, status);
      setSelectedRequest(null);
      fetchRequests(); // Refresh list
    } catch (err) {
      alert('Error updating status: ' + err.message);
    }
  };

  const getStatusBadge = (status) => {
    const s = status?.toUpperCase() || 'SUBMITTED';
    if (s === 'APPROVED') {
      return <span className="px-3 py-1 text-xs font-bold text-green-700 bg-green-100 rounded-full flex items-center gap-1.5 w-fit"><CheckCircle size={14} /> APPROVED</span>;
    } else if (s === 'REJECTED') {
      return <span className="px-3 py-1 text-xs font-bold text-red-700 bg-red-100 rounded-full flex items-center gap-1.5 w-fit"><AlertCircle size={14} /> REJECTED</span>;
    } else {
      return <span className="px-3 py-1 text-xs font-bold text-amber-700 bg-amber-100 rounded-full flex items-center gap-1.5 w-fit"><Clock size={14} /> SUBMITTED</span>;
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-700"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">All Vendor Change Requests</h1>
        <p className="text-slate-500">Track and manage your vendor creation/modification requests.</p>
      </div>

      {isReadOnly && (
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
          <AlertTriangle size={18} className="flex-shrink-0" />
          You have Read Only access. You can view the requests but cannot approve or reject them.
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Vendor Info</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Country/Curr</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Requested By</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100 text-sm">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    No change requests found.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{req.vendorName}</div>
                      <div className="text-xs text-slate-500">{req.vendorNumber}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {req.vendorType?.typeName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div>{req.country?.countryName || 'N/A'}</div>
                      <div className="text-xs">{req.currency?.currencyCode || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-800 font-medium">
                      {req.submittedBy || 'Unknown'}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(req.status)}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleView(req)}
                          className="p-2 border-[1.5px] border-[#d97706] text-[#d97706] rounded-md hover:bg-[#d97706]/10 transition"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => req.status === 'PENDING' && !isReadOnly && handleAction(req.id, 'APPROVED')}
                          disabled={req.status !== 'PENDING' || isReadOnly}
                          className={`p-2 bg-[#16a34a] text-white rounded-md transition ${req.status !== 'PENDING' || isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#15803d]'}`}
                          title="Approve Request"
                        >
                          <CheckCircle size={18} />
                        </button>
                        <button
                          onClick={() => req.status === 'PENDING' && !isReadOnly && handleAction(req.id, 'REJECTED')}
                          disabled={req.status !== 'PENDING' || isReadOnly}
                          className={`p-2 bg-[#dc2626] text-white rounded-md transition ${req.status !== 'PENDING' || isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#b91c1c]'}`}
                          title="Reject Request"
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Request Details</h2>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-slate-500 hover:text-slate-700 text-2xl"
              >
                ×
              </button>
            </div>

            {/* Tabs Header */}
            <div className="px-6 flex border-b border-slate-200 bg-slate-50">
              <button 
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'DETAILS' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                onClick={() => setActiveTab('DETAILS')}
              >
                Request Details
              </button>
              <button 
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'AUDIT' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                onClick={() => setActiveTab('AUDIT')}
              >
                Audit Trail
              </button>
            </div>

            <div className="p-6 space-y-6">
              {activeTab === 'DETAILS' ? (
                <>
              {/* General Information */}
              <div>
                <h3 className="text-sm font-semibold text-slate-600 uppercase mb-3">General Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Vendor Number</label>
                    <p className="text-sm font-mono text-slate-800 mt-1">{selectedRequest.vendorNumber}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Vendor Name</label>
                    <p className="text-sm text-slate-800 mt-1">{selectedRequest.vendorName}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Vendor Type</label>
                    <p className="text-sm text-slate-800 mt-1">{selectedRequest.vendorType?.typeName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Requested By</label>
                    <p className="text-sm font-medium text-slate-800 mt-1">{selectedRequest.submittedBy || 'Unknown'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Status</label>
                    <p className="text-sm mt-1">{getStatusBadge(selectedRequest.status)}</p>
                  </div>
                </div>
              </div>

              {/* Location & Currency */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-sm font-semibold text-slate-600 uppercase mb-3">Location & Currency</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Country</label>
                    <p className="text-sm text-slate-800 mt-1">{selectedRequest.country?.countryName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Currency</label>
                    <p className="text-sm text-slate-800 mt-1">
                      {selectedRequest.currency?.currencyCode || 'N/A'}
                      {selectedRequest.currency?.currencyName && ` (${selectedRequest.currency.currencyName})`}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Tax ID / VAT</label>
                    <p className="text-sm text-slate-800 mt-1">{selectedRequest.taxId || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Bank Account No.</label>
                    <p className="text-sm text-slate-800 mt-1">{selectedRequest.bankAccountNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Purchasing Org.</label>
                    <p className="text-sm text-slate-800 mt-1">{selectedRequest.purchasingOrganization || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Reason for Change */}
              {selectedRequest.reasonForChange && (
                <div className="border-t border-slate-200 pt-6">
                  <h3 className="text-sm font-semibold text-slate-600 uppercase mb-3">Reason for Change</h3>
                  <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded border border-slate-200">
                    {selectedRequest.reasonForChange}
                  </p>
                </div>
              )}

              {/* Metadata */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-sm font-semibold text-slate-600 uppercase mb-3">Metadata</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Request ID</label>
                    <p className="text-xs font-mono text-slate-600 mt-1">{selectedRequest.id}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase">Created At</label>
                    <p className="text-xs text-slate-600 mt-1">{new Date(typeof selectedRequest.createdAt === 'string' && !selectedRequest.createdAt.includes('Z') && !selectedRequest.createdAt.includes('+') ? selectedRequest.createdAt + 'Z' : selectedRequest.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
              </>
              ) : (
                <AuditTrailTab requestId={selectedRequest.vendorNumber} />
              )}

              {/* Actions */}
              <div className="border-t border-slate-200 pt-6 flex gap-3">
                {selectedRequest.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleAction(selectedRequest.id, 'APPROVED')}
                      disabled={isReadOnly}
                      className={`flex-1 px-4 py-2 bg-green-600 text-white rounded font-medium text-sm transition ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700'}`}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction(selectedRequest.id, 'REJECTED')}
                      disabled={isReadOnly}
                      className={`flex-1 px-4 py-2 bg-red-600 text-white rounded font-medium text-sm transition ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-700'}`}
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded hover:bg-slate-100 transition font-medium text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
