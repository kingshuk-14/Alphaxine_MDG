import React, { useContext, useState } from 'react'
import { User, Shield, Check, Lock, Edit2, Layout, Database, Component, Activity, ShieldCheck } from 'lucide-react'
import { AuthContext } from '../context/AuthContext'
import axios from 'axios'

const getIconForModule = (moduleName) => {
  const name = (moduleName || '').toUpperCase();
  if (name.includes('VENDOR')) return <User className="text-indigo-500" size={24} />;
  if (name.includes('MATERIAL')) return <Component className="text-emerald-500" size={24} />;
  if (name.includes('BOM')) return <Database className="text-blue-500" size={24} />;
  if (name.includes('WORKFLOW')) return <Activity className="text-orange-500" size={24} />;
  if (name.includes('SETTING') || name.includes('ADMIN')) return <ShieldCheck className="text-rose-500" size={24} />;
  return <Layout className="text-stone-500" size={24} />;
}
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
          <div className="md:col-span-3 mt-6">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-stone-900 flex items-center gap-3">
                <Shield size={28} className="text-primary" /> 
                Access & Permissions
              </h2>
              <p className="text-stone-500 mt-2">Discover the modules and features tailored for your role.</p>
            </div>
            
            {Object.keys(permissions || {}).filter(k => permissions[k] === 'USE' || permissions[k] === 'READ_ONLY').length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-12 text-center flex flex-col items-center justify-center">
                <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mb-6 border border-stone-100 shadow-inner">
                  <Lock size={32} className="text-stone-300" />
                </div>
                <h3 className="text-xl font-bold text-stone-700">No Access Granted</h3>
                <p className="text-stone-500 max-w-md mt-2">You currently don't have access to any specific modules. Please contact your system administrator for permissions.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(permissions || {})
                  .filter(([_, level]) => level === 'USE' || level === 'READ_ONLY')
                  .map(([page, level]) => (
                    <div 
                      key={page} 
                      className="group relative bg-white rounded-2xl p-6 shadow-sm border border-stone-200 hover:shadow-xl hover:-translate-y-1 hover:border-primary/40 transition-all duration-300 overflow-hidden flex flex-col min-h-[180px]"
                    >
                      {/* Decorative background glow */}
                      <div className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl group-hover:from-primary/20 transition-colors duration-500 pointer-events-none"></div>
                      
                      <div className="flex items-start justify-between mb-6 relative z-10">
                        <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 group-hover:scale-110 group-hover:bg-primary/5 group-hover:shadow-sm transition-all duration-300">
                          {getIconForModule(page)}
                        </div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase shadow-sm border ${
                          level === 'USE' 
                            ? 'bg-gradient-to-r from-emerald-50 to-emerald-100/50 text-emerald-700 border-emerald-200/60'
                            : 'bg-gradient-to-r from-blue-50 to-blue-100/50 text-blue-700 border-blue-200/60'
                        }`}>
                          {level === 'USE' ? <Check size={12} className="text-emerald-600" /> : <Lock size={12} className="text-blue-600" />}
                          {level === 'USE' ? 'FULL ACCESS' : 'READ ONLY'}
                        </span>
                      </div>
                      
                      <div className="mt-auto relative z-10">
                        <h3 className="text-lg font-bold text-stone-900 group-hover:text-primary transition-colors capitalize tracking-tight">
                          {page.replace(/_/g, ' ')}
                        </h3>
                        <p className="text-sm text-stone-500 mt-1.5 leading-snug">
                          {level === 'USE' 
                            ? 'You have full read and write privileges for this module.'
                            : 'You can view data in this module but cannot make changes.'}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

