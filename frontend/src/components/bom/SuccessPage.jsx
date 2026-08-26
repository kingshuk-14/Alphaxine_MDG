import React, { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useBOMStore } from '../../store/useBOMStore'

export default function SuccessPage({ bomData }) {
  const navigate = useNavigate()
  const resetForm = useBOMStore((state) => state.resetForm)

  const handleNavigate = (path) => {
    resetForm()
    navigate(path)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-8">
        <div className="text-center mb-6">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Request Submitted Successfully</h1>
          <p className="text-gray-600">Your BOM Change request has been submitted and is now being processed</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Request ID</p>
              <p className="text-lg font-bold text-red-600">{bomData?.requestId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Current Status</p>
              <p className="text-lg font-semibold text-blue-600">In Review</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-600">Estimated Completion Time</p>
            <p className="text-gray-800">3-5 business days</p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Workflow Progress</h3>
          <div className="space-y-2">
            <div className="flex items-center">
              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-sm">✓</div>
              <span className="ml-3 text-gray-700">Submitted</span>
            </div>
            <div className="flex items-center">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm">▸</div>
              <span className="ml-3 text-gray-700">In Review</span>
            </div>
            <div className="flex items-center">
              <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 text-sm">○</div>
              <span className="ml-3 text-gray-500">Approved</span>
            </div>
            <div className="flex items-center">
              <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 text-sm">○</div>
              <span className="ml-3 text-gray-500">Completed</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => handleNavigate('/bom/change-requests')}
            className="flex-1 px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 font-medium"
          >
            View My Requests
          </button>
          <button
            onClick={() => handleNavigate('/')}
            className="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
