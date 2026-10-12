import React, { useState, useEffect, useContext } from 'react';
import { vendorAPI } from '../../utils/vendorAPI';
import { AuthContext } from '../../context/AuthContext';
import { AlertTriangle } from 'lucide-react';

export default function CreateVendor() {
  const [formData, setFormData] = useState({
    vendorName: '',
    vendorType: '',
    reasonForChange: '',
    
    // Stage 1 - General Data
    vendorShortName: '',
    region: '',
    address: '',
    language: '',
    taxId: '',
    
    // Stage 2 - Company Code Data
    reconciliationAccount: '',
    paymentTerms: '',
    bankKey: '',
    bankAccountNumber: '',
    iban: '',
    country: '',
    currency: '',

    // Stage 3 - Purchasing Organization Data
    purchasingOrganization: '',
    orderCurrency: '',
    incoterms: '',
    minimumOrderValue: '',
    vendorEvaluationScore: '',
    complianceStatus: ''
  });

  const [dropdowns, setDropdowns] = useState({
    types: [],
    countries: [],
    currencies: []
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const { user, permissions } = useContext(AuthContext);
  const isReadOnly = user?.role !== 'SUPER_ADMIN' && permissions?.['Create Vendor'] === 'READ_ONLY';
  
  // Modals state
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
        vendorName: formData.vendorName,
        vendorType: formData.vendorType ? { id: formData.vendorType } : null,
        reasonForChange: formData.reasonForChange,
        
        vendorShortName: formData.vendorShortName,
        region: formData.region,
        address: formData.address,
        language: formData.language,
        taxId: formData.taxId,

        reconciliationAccount: formData.reconciliationAccount,
        paymentTerms: formData.paymentTerms,
        bankKey: formData.bankKey,
        bankAccountNumber: formData.bankAccountNumber,
        iban: formData.iban,
        country: formData.country ? { id: formData.country } : null,
        currency: formData.currency ? { id: formData.currency } : null,

        purchasingOrganization: formData.purchasingOrganization,
        orderCurrency: formData.orderCurrency,
        incoterms: formData.incoterms,
        minimumOrderValue: formData.minimumOrderValue ? parseFloat(formData.minimumOrderValue) : null,
        vendorEvaluationScore: formData.vendorEvaluationScore ? parseFloat(formData.vendorEvaluationScore) : null,
        complianceStatus: formData.complianceStatus,
        submittedBy: user?.username || 'Unknown'
      };

      await vendorAPI.createVendor(payload);
      setMsg({ type: 'success', text: 'Vendor change request submitted successfully!' });
      
      // Reset form
      setFormData({
        vendorName: '', vendorType: '', reasonForChange: '',
        vendorShortName: '', region: '', address: '', language: '', taxId: '',
        reconciliationAccount: '', paymentTerms: '', bankKey: '', bankAccountNumber: '', iban: '', country: '', currency: '',
        purchasingOrganization: '', orderCurrency: '', incoterms: '', minimumOrderValue: '', vendorEvaluationScore: '', complianceStatus: ''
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
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Create Vendor</h1>
        <p className="text-slate-500">Submit a new vendor master change request across all three data stages.</p>
      </div>

      {isReadOnly && (
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
          <AlertTriangle size={18} className="flex-shrink-0" />
          You have Read Only access. You can view the form but cannot submit a change request.
        </div>
      )}

      {msg.text && (
        <div className={`mb-6 p-4 rounded-lg ${msg.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Stage 1 - General Data */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600 font-bold text-sm">1</div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">General Data</h2>
                <p className="text-sm text-slate-500">Basic information and identification</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Vendor Name<span className="text-red-500 ml-1">*</span></label>
                <input type="text" name="vendorName" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.vendorName} onChange={handleChange} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Short Vendor Name</label>
                <input type="text" name="vendorShortName" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.vendorShortName} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Type<span className="text-red-500 ml-1">*</span></label>
                <div className="flex gap-2">
                  <select name="vendorType" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.vendorType} onChange={handleChange} required>
                    <option value="">Select type</option>
                    {dropdowns.types.map(t => <option key={t.id} value={t.id}>{t.typeName}</option>)}
                  </select>
                  <button type="button" onClick={() => setShowTypeModal(true)} className="p-2 border border-slate-300 rounded-lg text-slate-600">+</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tax ID / VAT Registration</label>
                <input type="text" name="taxId" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.taxId} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Language</label>
                <input type="text" name="language" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.language} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Region</label>
                <input type="text" name="region" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.region} onChange={handleChange} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <textarea name="address" rows="2" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.address} onChange={handleChange}></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* Stage 2 - Company Code Data */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="bg-blue-50 p-2 rounded-lg text-blue-600 font-bold text-sm">2</div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Company Code Data</h2>
                <p className="text-sm text-slate-500">Financial and banking details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Reconciliation Account</label>
                <input type="text" name="reconciliationAccount" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.reconciliationAccount} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Payment Terms</label>
                <input type="text" name="paymentTerms" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.paymentTerms} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Bank Key</label>
                <input type="text" name="bankKey" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.bankKey} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Bank Account Number</label>
                <input type="text" name="bankAccountNumber" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.bankAccountNumber} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">IBAN</label>
                <input type="text" name="iban" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.iban} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Country<span className="text-red-500 ml-1">*</span></label>
                <div className="flex gap-2">
                  <select name="country" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.country} onChange={handleChange} required>
                    <option value="">Select country</option>
                    {dropdowns.countries.map(c => <option key={c.id} value={c.id}>{c.countryName}</option>)}
                  </select>
                  <button type="button" onClick={() => setShowCountryModal(true)} className="p-2 border border-slate-300 rounded-lg text-slate-600">+</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Currency<span className="text-red-500 ml-1">*</span></label>
                <div className="flex gap-2">
                  <select name="currency" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.currency} onChange={handleChange} required>
                    <option value="">Select currency</option>
                    {dropdowns.currencies.map(c => <option key={c.id} value={c.id}>{c.currencyCode}</option>)}
                  </select>
                  <button type="button" onClick={() => setShowCurrencyModal(true)} className="p-2 border border-slate-300 rounded-lg text-slate-600">+</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stage 3 - Purchasing Organization Data */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="bg-purple-50 p-2 rounded-lg text-purple-600 font-bold text-sm">3</div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Purchasing Organization Data</h2>
                <p className="text-sm text-slate-500">Order and compliance details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Purchasing Organization</label>
                <input type="text" name="purchasingOrganization" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.purchasingOrganization} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Order Currency</label>
                <input type="text" name="orderCurrency" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.orderCurrency} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Incoterms</label>
                <input type="text" name="incoterms" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.incoterms} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Minimum Order Value</label>
                <input type="number" step="0.01" name="minimumOrderValue" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.minimumOrderValue} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vendor Evaluation Score</label>
                <input type="number" step="0.1" name="vendorEvaluationScore" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.vendorEvaluationScore} onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Compliance Status (BR-210)</label>
                <input type="text" name="complianceStatus" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.complianceStatus} onChange={handleChange} />
              </div>
            </div>
          </div>
        </div>

        {/* Reason for Change */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6">
            <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Request<span className="text-red-500 ml-1">*</span></label>
            <textarea name="reasonForChange" rows="3" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" value={formData.reasonForChange} onChange={handleChange} required></textarea>
          </div>
          <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3 border-t border-slate-100">
            <button type="button" className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium rounded-lg transition-colors">Cancel</button>
            <button type="submit" disabled={submitting || isReadOnly} className={`px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg transition-colors ${submitting || isReadOnly ? 'opacity-70 cursor-not-allowed' : ''}`} title={isReadOnly ? "You have read-only access" : ""}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </div>
      </form>

      {/* Vendor Type Modal */}
      {showTypeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Add Vendor Type</h3>
            <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg mb-4" placeholder="e.g. Service Provider" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} />
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowTypeModal(false)} className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg">Cancel</button>
              <button onClick={handleAddVendorType} disabled={addingType} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">Add Type</button>
            </div>
          </div>
        </div>
      )}

      {/* Country Modal */}
      {showCountryModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Add Country</h3>
            <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg mb-3" placeholder="Country Name" value={newCountry.name} onChange={(e) => setNewCountry(prev => ({ ...prev, name: e.target.value }))} />
            <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg mb-4" placeholder="Country Code" value={newCountry.code} onChange={(e) => setNewCountry(prev => ({ ...prev, code: e.target.value }))} />
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowCountryModal(false)} className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg">Cancel</button>
              <button onClick={handleAddCountry} disabled={addingCountry} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">Add Country</button>
            </div>
          </div>
        </div>
      )}

      {/* Currency Modal */}
      {showCurrencyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Add Currency</h3>
            <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg mb-3" placeholder="Currency Name" value={newCurrency.name} onChange={(e) => setNewCurrency(prev => ({ ...prev, name: e.target.value }))} />
            <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg mb-4" placeholder="Currency Code" value={newCurrency.code} onChange={(e) => setNewCurrency(prev => ({ ...prev, code: e.target.value }))} />
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowCurrencyModal(false)} className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg">Cancel</button>
              <button onClick={handleAddCurrency} disabled={addingCurrency} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">Add Currency</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
