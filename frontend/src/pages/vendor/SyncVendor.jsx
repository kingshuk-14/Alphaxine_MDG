import React, { useState, useEffect, useContext } from 'react'
import axios from 'axios'
import { AuthContext } from '../../context/AuthContext'
import { AlertTriangle } from 'lucide-react'

export default function SyncVendor() {
  const { user, permissions } = useContext(AuthContext)
  const isReadOnly = user?.role !== 'SUPER_ADMIN' && permissions?.['Vendor Sync'] === 'READ_ONLY'

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [syncStatus, setSyncStatus] = useState({ vendorPushPending: 0, vendorPullPending: 0 });

  const [logs, setLogs] = useState([]);

  const fetchSyncStatus = async () => {
    try {
      const response = await axios.get('/api/erp-sync/status');
      setSyncStatus(response.data);
      const logResponse = await axios.get('/api/erp-sync/logs');
      setLogs(logResponse.data.filter(log => log.entityType === 'VENDOR'));
    } catch (error) {
      console.error('Error fetching sync status or logs:', error);
    }
  };

  useEffect(() => {
    fetchSyncStatus();
  }, []);

  const syncFromErp = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await axios.post('/api/vendor/sync-from-erp');
      setMessage(response.data.message || 'Sync successful');
      fetchSyncStatus();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Sync failed');
    } finally {
      setLoading(false);
    }
  };

  const syncToErp = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await axios.post('/api/erp-sync/sync-vendors');
      setMessage(response.data.message || 'SAP Sync successful');
      fetchSyncStatus();
    } catch (error) {
      setMessage(error.response?.data?.message || 'SAP Sync failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div>
        <h1 className="text-3xl font-bold mb-1">Vendor List Synchronization</h1>
        <p className="text-gray-500 mb-6">Synchronize changes with enterprise system</p>
      </div>
      
      {isReadOnly && (
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
          <AlertTriangle size={18} className="flex-shrink-0" />
          You have Read Only access. You can view the status but cannot trigger sync actions.
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Ahead (Pending Push)</h2>
          <div className="mt-2 text-3xl font-bold text-gray-900">{syncStatus.vendorPushPending}</div>
          <p className="mt-1 text-sm text-gray-500">Vendors created/updated locally not yet in ERP</p>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Behind (Pending Pull)</h2>
          <div className="mt-2 text-3xl font-bold text-gray-900">{syncStatus.vendorPullPending}</div>
          <p className="mt-1 text-sm text-gray-500">ERP changes not yet fetched to local DB</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <p className="text-gray-600 mb-6">Use the buttons below to synchronize vendor data with the ERP system.</p>
        
        {message && (
          <div className={`p-4 mb-4 rounded ${message.toLowerCase().includes('fail') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {message}
          </div>
        )}

        <div className="flex gap-4">
          <button 
            onClick={syncFromErp} 
            disabled={loading || isReadOnly}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
            title={isReadOnly ? "You have read-only access" : ""}
          >
            {loading ? 'Syncing...' : 'Sync with ERP (Fetch)'}
          </button>
          
          <button 
            onClick={syncToErp} 
            disabled={loading || syncStatus.vendorPushPending === 0 || isReadOnly}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:bg-gray-400"
            title={isReadOnly ? "You have read-only access" : "Push vendors to SAP ECC"}
          >
            {loading ? 'Syncing...' : 'Sync to SAP ECC (Push)'}
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Sync History</h2>
        {logs.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No sync history available.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Direction</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entity ID</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(typeof log.createdAt === 'string' && !log.createdAt.includes('Z') && !log.createdAt.includes('+') ? log.createdAt + 'Z' : log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        log.syncDirection === 'PUSH' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {log.syncDirection}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        log.status === 'SYNCED' ? 'bg-green-100 text-green-800' : 
                        log.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.entityId === 0 ? 'Batch' : log.entityId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
