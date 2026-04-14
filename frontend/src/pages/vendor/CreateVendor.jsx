import React, { useState, useEffect } from 'react';
import { vendorAPI } from '../../utils/vendorAPI';

export default function CreateVendor() {
  const [formData, setFormData] = useState({
    vendorNumber: '',
    vendorName: '',
    vendorType: '',
    country: '',
    currency: '',
    reasonForChange: ''
  });

  const [dropdowns, setDropdowns] = useState({
    types: [],
    countries: [],
    currencies: []
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  
  // New state for modas
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [newCountry, setNewCountry] = useState({ name: '', code: '' });
  
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [newCurrency, setNewCurrency] = useState({ name: '', code: '' });

  const [addingType, setAddingType] = useState(false);
  const [addingCountry, setAddingCountry] = useState(false);
  const [addingCurrency, setAddingCurrency] = useState(false);

  useEffect(() => {
    const fetchDropdowns = async () => {
      setLoading(true);
      try {
        const [types, countries, currencies] = await Promise.all([
          vendorAPI.getVendorTypes(),
          vendorAPI.getCountries(),
          vendorAPI.getCurrencies()
        ]);
        setDropdowns({ types, countries, currencies });
      } catch (error) {
        console.error('Error fetching dropdowns:', error);
        setMsg({ type: 'error', text: 'Failed to load form data. Please try again later.' });
      } finally {
        setLoading(false);
      }
    };
    fetchDropdowns();
  }, []);

  const handleAddVendorType = async (e) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;
    
    setAddingType(true);
    try {
      const result = await vendorAPI.addVendorType({ typeName: newTypeName.trim() });
      setDropdowns(prev => ({
        ...prev,
        types: [...prev.types, result]
      }));
      setFormData(prev => ({ ...prev, vendorType: result.id }));
      setNewTypeName('');
      setShowTypeModal(false);
    } catch (error) {
      console.error('Error adding vendor type:', error);
      alert('Failed to add vendor type: ' + error.message);
    } finally {
      setAddingType(false);
    }
  };

  const handleAddCountry = async (e) => {
    e.preventDefault();
    if (!newCountry.name.trim() || !newCountry.code.trim()) return;
    setAddingCountry(true);
    try {
      const result = await vendorAPI.addCountry({ 
        countryName: newCountry.name.trim(),
        countryCode: newCountry.code.trim()
      });
      setDropdowns(prev => ({ ...prev, countries: [...prev.countries, result] }));
      setFormData(prev => ({ ...prev, country: result.id }));
      setNewCountry({ name: '', code: '' });
      setShowCountryModal(false);
    } catch (error) {
      alert('Failed to add country: ' + error.message);
    } finally {
      setAddingCountry(false);
    }
  };

  const handleAddCurrency = async (e) => {
    e.preventDefault();
    if (!newCurrency.name.trim() || !newCurrency.code.trim()) return;
    setAddingCurrency(true);
    try {
      const result = await vendorAPI.addCurrency({ 
        currencyName: newCurrency.name.trim(),
        currencyCode: newCurrency.code.trim()
      });
      setDropdowns(prev => ({ ...prev, currencies: [...prev.currencies, result] }));
      setFormData(prev => ({ ...prev, currency: result.id }));
      setNewCurrency({ name: '', code: '' });
      setShowCurrencyModal(false);
    } catch (error) {
      alert('Failed to add currency: ' + error.message);
    } finally {
      setAddingCurrency(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ type: '', text: '' });

    try {
      const payload = {
        vendorNumber: formData.vendorNumber,
        vendorName: formData.vendorName,
        vendorType: formData.vendorType ? { id: formData.vendorType } : null,
        country: formData.country ? { id: formData.country } : null,
        currency: formData.currency ? { id: formData.currency } : null,
        reasonForChange: formData.reasonForChange
      };

      await vendorAPI.createVendor(payload);
      setMsg({ type: 'success', text: 'Vendor change request submitted successfully!' });
      setFormData({
        vendorNumber: '',
        vendorName: '',
        vendorType: '',
        country: '',
        currency: '',
        reasonForChange: ''
      });
    } catch (error) {
      console.error('Error submitting vendor request:', error);
      setMsg({ type: 'error', text: error.message || 'Failed to submit request.' });
    } finally {
      setSubmitting(false);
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
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Create Vendor</h1>
        <p className="text-slate-500">Submit a new vendor master change request using the guided form below.</p>
      </div>

      {msg.text && (
        <div className={`mb-6 p-4 rounded-lg ${msg.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6">
          <div className="flex items-start gap-4 mb-6 pb-6 border-b border-slate-100">
            <div className="bg-emerald-50 p-3 rounded-lg">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">Vendor Details</h2>
              <p className="text-sm text-slate-500">Basic information for the vendor record</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Number</label>
              <input
                type="text"
                name="vendorNumber"
                placeholder="e.g. VND-200001"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                value={formData.vendorNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Type</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    name="vendorType"
                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.25rem' }}
                    value={formData.vendorType}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select type</option>
                    {dropdowns.types.map(t => (
                      <option key={t.id} value={t.id}>{t.typeName}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTypeModal(true)}
                  className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors text-slate-600"
                  title="Add Vendor Type"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Name</label>
              <input
                type="text"
                name="vendorName"
                placeholder="Legal name of the vendor company"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                value={formData.vendorName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    name="country"
                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.25rem' }}
                    value={formData.country}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select country</option>
                    {dropdowns.countries.map(c => (
                      <option key={c.id} value={c.id}>{c.countryName}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCountryModal(true)}
                  className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors text-slate-600"
                  title="Add Country"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    name="currency"
                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all appearance-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.25rem' }}
                    value={formData.currency}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select currency</option>
                    {dropdowns.currencies.map(c => (
                      <option key={c.id} value={c.id}>{c.currencyCode} - {c.currencyName}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCurrencyModal(true)}
                  className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors text-slate-600"
                  title="Add Currency"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Change</label>
              <textarea
                name="reasonForChange"
                rows="4"
                placeholder="Describe the reason for creating this vendor record..."
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                value={formData.reasonForChange}
                onChange={handleChange}
                required
              ></textarea>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-amber-900 font-medium rounded-lg transition-colors shadow-sm"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={`px-4 py-2 bg-red-700 hover:bg-red-800 text-white font-medium rounded-lg transition-colors shadow-sm ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </form>

      {/* Vendor Type Modal */}
      {showTypeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-800">Add Vendor Type</h3>
              <button onClick={() => setShowTypeModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddVendorType}>
              <div className="p-6">
                <label className="block text-sm font-medium text-slate-700 mb-1">Type Name</label>
                <input
                  type="text"
                  autoFocus
                  className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                  placeholder="e.g. Service Provider"
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  required
                />
              </div>
              <div className="px-6 py-4 bg-slate-50 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowTypeModal(false)}
                  className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingType}
                  className={`px-4 py-2 bg-red-700 hover:bg-red-800 text-white font-medium rounded-lg transition-colors shadow-sm ${addingType ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {addingType ? 'Adding...' : 'Add Type'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Country Modal */}
      {showCountryModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-800">Add Country</h3>
              <button onClick={() => setShowCountryModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddCountry}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Country Name</label>
                  <input
                    type="text"
                    autoFocus
                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                    placeholder="e.g. United Kingdom"
                    value={newCountry.name}
                    onChange={(e) => setNewCountry(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Country Code</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                    placeholder="e.g. UK"
                    value={newCountry.code}
                    onChange={(e) => setNewCountry(prev => ({ ...prev, code: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="px-6 py-4 bg-slate-50 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCountryModal(false)}
                  className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingCountry}
                  className={`px-4 py-2 bg-red-700 hover:bg-red-800 text-white font-medium rounded-lg transition-colors shadow-sm ${addingCountry ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {addingCountry ? 'Adding...' : 'Add Country'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Currency Modal */}
      {showCurrencyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-800">Add Currency</h3>
              <button onClick={() => setShowCurrencyModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddCurrency}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Currency Name</label>
                  <input
                    type="text"
                    autoFocus
                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                    placeholder="e.g. Euro"
                    value={newCurrency.name}
                    onChange={(e) => setNewCurrency(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Currency Code</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all"
                    placeholder="e.g. EUR"
                    value={newCurrency.code}
                    onChange={(e) => setNewCurrency(prev => ({ ...prev, code: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="px-6 py-4 bg-slate-50 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCurrencyModal(false)}
                  className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingCurrency}
                  className={`px-4 py-2 bg-red-700 hover:bg-red-800 text-white font-medium rounded-lg transition-colors shadow-sm ${addingCurrency ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {addingCurrency ? 'Adding...' : 'Add Currency'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
