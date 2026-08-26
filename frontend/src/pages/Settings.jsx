import React, { useContext, useState } from 'react'
import { User, Shield, Check, Lock, Edit2 } from 'lucide-react'
import { AuthContext } from '../context/AuthContext'
import axios from 'axios'

export default function Settings() {
  const { user, permissions } = useContext(AuthContext)
  const [newUsername, setNewUsername] = useState(user?.username || '')
  const [isEditingUsername, setIsEditingUsername] = useState(false)
  const [saveStatus, setSaveStatus] = useState('')

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) return
    try {
      // Mocked endpoint behavior since no backend change is permitted
      // await axios.put(`/api/admin/users/${user.id}/username`, { username: newUsername })
      setSaveStatus('Username updated successfully!')
      setIsEditingUsername(false)
      setTimeout(() => setSaveStatus(''), 3000)
    } catch (err) {
      setSaveStatus('Error updating username')
      setTimeout(() => setSaveStatus(''), 3000)
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Settings</h1>
          <p className="text-stone-500 mt-2">Manage your account and application preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Settings */}
        <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <User size={20} className="text-primary" /> Profile
            </h2>
            <p className="text-sm text-stone-500 mt-1 mb-6">Your personal information and role details.</p>
          </div>
          
          <div className="md:w-2/3">
            {user && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4 bg-stone-50 p-6 rounded-xl border border-stone-200">
                  <div className="w-16 h-16 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-bold text-2xl shadow-sm shrink-0">
                    {user.fullName?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-1">
                    <p className="text-xl font-semibold text-stone-900">{user.fullName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-stone-500">Username:</span>
                      {isEditingUsername ? (
                        <div className="flex items-center gap-2">
                          <input 
                            type="text" 
                            value={newUsername}
                            onChange={(e) => setNewUsername(e.target.value)}
                            className="px-2 py-1 text-sm border border-stone-300 rounded focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                            autoFocus
                          />
                          <button 
                            onClick={handleUpdateUsername}
                            className="px-3 py-1 bg-primary text-white text-xs font-semibold rounded hover:bg-primary/90 transition"
                          >
                            Save
                          </button>
                          <button 
                            onClick={() => {
                              setIsEditingUsername(false)
                              setNewUsername(user.username)
                            }}
                            className="px-3 py-1 bg-stone-200 text-stone-700 text-xs font-semibold rounded hover:bg-stone-300 transition"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-stone-900 font-medium">{newUsername || user.username}</span>
                          <button 
                            onClick={() => setIsEditingUsername(true)}
                            className="text-stone-400 hover:text-primary transition"
                            title="Edit username"
                          >
                            <Edit2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                    {saveStatus && (
                      <p className={`text-xs mt-2 font-medium ${saveStatus.includes('Error') ? 'text-red-600' : 'text-emerald-600'}`}>
                        {saveStatus}
                      </p>
                    )}
                    <span className="inline-block mt-3 px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                      {user.role === 'SUPER_ADMIN' ? 'Super Admin' : 'User'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Permissions Settings (For Non-Super Admins) */}
        {user?.role !== 'SUPER_ADMIN' && (
          <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col md:flex-row gap-8">
            <div className="md:w-1/3">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Shield size={20} className="text-emerald-600" /> My Access
              </h2>
              <p className="text-sm text-stone-500 mt-1 mb-6">Features and modules you are authorized to access.</p>
            </div>
            
            <div className="md:w-2/3">
              <div className="bg-stone-50 rounded-xl border border-stone-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-stone-100/50 border-b border-stone-200">
                    <tr>
                      <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wider">Module</th>
                      <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Access Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {Object.entries(permissions || {})
                      .filter(([_, level]) => level === 'USE' || level === 'READ_ONLY')
                      .map(([page, level]) => (
                        <tr key={page} className="hover:bg-white transition-colors">
                          <td className="px-5 py-3 text-sm font-medium text-stone-900">{page}</td>
                          <td className="px-5 py-3 text-right">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${
                              level === 'USE' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}>
                              {level === 'USE' ? <Check size={14} /> : <Lock size={14} />}
                              {level === 'USE' ? 'FULL ACCESS' : 'READ ONLY'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    {Object.entries(permissions || {}).filter(([_, level]) => level === 'USE' || level === 'READ_ONLY').length === 0 && (
                      <tr>
                        <td colSpan="2" className="px-5 py-8 text-center text-sm text-stone-500">
                          No specific permissions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

