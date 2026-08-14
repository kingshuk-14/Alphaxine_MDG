import React, { useState } from 'react'
import { User, Bell, Shield, Smartphone, Globe, Save } from 'lucide-react'

export default function Settings() {
  const [settings, setSettings] = useState({
    name: 'Admin User',
    email: 'admin@alphaxine.com',
    emailNotifications: true,
    pushNotifications: false,
    twoFactorAuth: true,
    language: 'en',
  })

  const [isSaving, setIsSaving] = useState(false)

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setSettings(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      // Simulating an API save call
    }, 800)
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
