import React from 'react';
import { useNavigate } from 'react-router-dom';
import useMaterialStore from '../../store/useMaterialStore';
import { CheckCircle } from 'lucide-react';

const MaterialSuccess = () => {
  const navigate = useNavigate();
  const { submittedData } = useMaterialStore();

  if (!submittedData) {
    return <div className="text-center py-8">No data submitted</div>;
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex justify-center mb-4 text-green-500">
          <CheckCircle size={64} />
        </div>
        <h2 className="text-3xl font-bold text-green-700">Material Request Submitted</h2>
        <p className="text-gray-600 mt-2">Your material change request has been successfully created</p>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="font-semibold text-green-900 mb-4">Request Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Request ID</span>
            <span className="font-bold text-red-600">{submittedData.requestId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Status</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              In Review
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Material Number</span>
            <span className="font-medium">{submittedData.materialNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Material Name</span>
            <span className="font-medium">{submittedData.materialName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Material Type</span>
            <span className="font-medium">{submittedData.materialTypeName}</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-4">Workflow Status</h3>
        <div className="flex items-center justify-between">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">✓</div>
            <p className="text-xs mt-2 font-medium">Submitted</p>
          </div>
          <div className="flex-1 h-1 bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-yellow-400 text-white flex items-center justify-center font-bold">●</div>
            <p className="text-xs mt-2 font-medium">In Review</p>
          </div>
          <div className="flex-1 h-1 bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-bold">●</div>
            <p className="text-xs mt-2 font-medium">Approved</p>
          </div>
          <div className="flex-1 h-1 bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-bold">●</div>
            <p className="text-xs mt-2 font-medium">Completed</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          onClick={() => navigate('/material/change-requests')}
          className="flex-1 border border-indigo-600 text-indigo-600 py-3 rounded-lg font-medium hover:bg-indigo-50 transition"
        >
          View Change Requests
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default MaterialSuccess;
