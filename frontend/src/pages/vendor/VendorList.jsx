import React, { useState, useEffect } from 'react';
import { vendorAPI } from '../../utils/vendorAPI';

export default function VendorList() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-700"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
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

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Vendor Number</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Vendor Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Short Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Type</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">Country/Currency</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-600 uppercase">CreatedAt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {vendors.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    No approved vendors found in the system.
                  </td>
                </tr>
              ) : (
                vendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-slate-50 transition-colors">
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
