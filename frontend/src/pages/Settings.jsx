import React, { useState, useEffect } from 'react'
import { User, Bell, Shield, Smartphone, Globe, Save, AlertCircle } from 'lucide-react'

export default function Settings() {
  const [settings, setSettings] = useState({
    name: '',
    email: '',
    emailNotifications: true,
    pushNotifications: false,
    twoFactorAuth: false,
    language: 'en',
  })

  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [loading, setLoading] = useState(true)

  // Load settings from API on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/settings', { cache: 'no-store' })
        if (response.ok) {
          const data = await response.json()
          // Merge API values with sensible defaults for fields not yet persisted
          setSettings(prev => ({
            ...prev,
            name: data.name || '',
            email: data.email || '',
            emailNotifications: data.emailNotifications ?? true,
            pushNotifications: data.pushNotifications ?? false,
            twoFactorAuth: data.twoFactorAuth ?? false,
            language: data.language || 'en',
          }))
        }
      } catch (err) {
        console.warn('Could not load settings from API:', err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchSettings()
  }, [])

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setSettings(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    setSaveError(null)
    setSaveSuccess(false)
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (!response.ok) throw new Error('Server returned ' + response.status)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err) {
      setSaveError('Failed to save settings. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const ToggleSwitch = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between py-4 border-b border-stone-100 last:border-0">
      <div>
        <p className="font-semibold text-stone-900">{label}</p>
        <p className="text-sm text-stone-500">{description}</p>
      </div>
      <button
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checked ? 'bg-primary' : 'bg-stone-300'}`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}
        />
      </button>
    </div>
  )

  if (loading) {
    return (
      <div className="p-8 max-w-4xl mx-auto flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Settings</h1>
          <p className="text-stone-500 mt-2">Manage your account and application preferences.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition shadow-sm disabled:opacity-70"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Save feedback */}
      {saveSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-medium">
          ✓ Settings saved successfully.
        </div>
      )}
      {saveError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium flex items-center gap-2">
          <AlertCircle size={16} /> {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Settings */}
        <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <User size={20} className="text-primary" /> Profile
            </h2>
            <p className="text-sm text-stone-500 mt-1">Update your personal information and email address.</p>
          </div>
          <div className="md:w-2/3 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                value={settings.name}
                onChange={handleChange}
                placeholder="Your full name"
                className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="you@company.com"
                className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Bell size={20} className="text-primary" /> Notifications
            </h2>
            <p className="text-sm text-stone-500 mt-1">Choose how you want to be notified about approvals and workflows.</p>
          </div>
          <div className="md:w-2/3">
            <ToggleSwitch
              label="Email Notifications"
              description="Receive daily summaries and critical alerts via email."
              checked={settings.emailNotifications}
              onChange={() => handleToggle('emailNotifications')}
            />
            <ToggleSwitch
              label="Push Notifications"
              description="Receive immediate alerts in your browser."
              checked={settings.pushNotifications}
              onChange={() => handleToggle('pushNotifications')}
            />
          </div>
        </div>

        {/* Security & System */}
        <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-stone-200 p-6 flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Shield size={20} className="text-primary" /> Security
              </h2>
              <p className="text-sm text-stone-500 mt-1">Manage your account security and two-factor authentication.</p>
            </div>
          </div>
          <div className="md:w-2/3">
            <ToggleSwitch
              label="Two-Factor Authentication (2FA)"
              description="Require an extra security step when logging in."
              checked={settings.twoFactorAuth}
              onChange={() => handleToggle('twoFactorAuth')}
            />
            
            <div className="mt-6 pt-6 border-t border-stone-100">
              <label className="block text-sm font-semibold text-stone-700 mb-1 flex items-center gap-2">
                <Globe size={16} /> Language Preference
              </label>
              <select
                name="language"
                value={settings.language}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition bg-white"
              >
                <option value="en">English (US)</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="es">Español</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

