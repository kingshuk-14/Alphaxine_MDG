import React, { useState, useEffect } from 'react';
import { vendorAPI } from '../../utils/vendorAPI';
import { Search } from 'lucide-react';

export default function VendorList() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const data = await vendorAPI.getApprovedVendorList();
      setVendors(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredVendors = vendors.filter(v => 
    v.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.vendorNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (v.vendorShortName && v.vendorShortName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-700"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Vendor Master List</h1>
          <p className="text-slate-500">Official list of all approved vendors in the organization.</p>
        </div>
        <div className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg text-sm font-semibold border border-emerald-200 shadow-sm">
          Total Approved: {vendors.length}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex flex-wrap gap-4 items-center justify-between bg-gray-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="Search vendors..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Vendor Number</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Vendor Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Short Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Country/Currency</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">CreatedAt</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100 text-sm">
              {filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    No approved vendors found matching your search.
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4 font-mono font-medium text-slate-800">
                      {vendor.vendorNumber}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 underline underline-offset-4 decoration-slate-200">
                      {vendor.vendorName}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {vendor.vendorShortName || '-'}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-xs font-medium border border-slate-200">
                        {vendor.vendorType?.typeName || 'Other'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <span>{vendor.country?.countryName || 'N/A'}</span>
                      <span className="mx-2 text-slate-300">|</span>
                      <span>{vendor.currency?.currencyCode || 'N/A'}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 italic">
                      {vendor.approvedAt ? new Date(vendor.approvedAt).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
