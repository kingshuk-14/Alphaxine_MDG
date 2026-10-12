import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Activity,
  Box,
  Layers,
  Plus,
  Users,
  CheckCircle,
  Clock,
  XCircle,
  FileSymlink
} from 'lucide-react';

export default function UserDashboard() {
  const { user, permissions } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.username) return;

    axios
      .get(`/api/dashboard/user?username=${encodeURIComponent(user.username)}`)
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load user dashboard data', err);
        setError('Failed to load personalized dashboard data.');
        setLoading(false);
      });
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-50 min-h-screen">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-slate-200 text-slate-600">
          <div className="h-4 w-4 rounded-full border-2 border-slate-600 border-t-transparent animate-spin" />
          <span className="text-sm font-medium">Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl shadow-sm text-sm">
          {error || 'Failed to load data.'}
        </div>
      </div>
    );
  }

  const { kpis, activityFeed } = data;

  // Helpers for checking permissions for quick actions
  const canCreateBOM = user?.role === 'SUPER_ADMIN' || permissions['BOM Create'] === 'USE';
  const canCreateMaterial = user?.role === 'SUPER_ADMIN' || permissions['Material Create'] === 'USE';
  const canCreateVendor = user?.role === 'SUPER_ADMIN' || permissions['Create Vendor'] === 'USE';

  const timeAgo = (dateStr) => {
    if (!dateStr) return "Unknown time";
    const date = new Date(dateStr);
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };

  const statusStyles = {
    Approved: "bg-green-100 text-green-700",
    Draft: "bg-slate-100 text-slate-600",
    Submitted: "bg-amber-100 text-amber-700",
    "In review": "bg-amber-100 text-amber-700",
    "Pending approval": "bg-amber-100 text-amber-700",
    "Waiting proposal": "bg-amber-100 text-amber-700",
    Completed: "bg-emerald-100 text-emerald-700",
    Rejected: "bg-red-100 text-red-700",
    Withdrawn: "bg-slate-100 text-slate-600",
  };

  const getInitials = (fullName) => {
    if (!fullName) return "U";
    return fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="p-4 sm:p-8 max-w-[1600px] mx-auto bg-slate-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
          Welcome back, {user?.fullName?.split(' ')[0] || user?.username}
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Here is a summary of your master data requests and activities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">My Pending Requests</p>
            <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><Clock size={18} /></div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{kpis.pendingRequests}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">My Approved Requests</p>
            <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600"><CheckCircle size={18} /></div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{kpis.approvedRequests}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">My Rejected Requests</p>
            <div className="bg-red-100 p-2 rounded-lg text-red-600"><XCircle size={18} /></div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{kpis.rejectedRequests}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <p className="text-base font-semibold text-slate-900 mb-0 flex items-center gap-2">
              <Activity size={18} className="text-blue-500" />
              My Recent Activity
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {activityFeed?.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {activityFeed.map((activity, idx) => (
                  <div key={idx} className="flex gap-3 p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white font-semibold text-xs bg-blue-600">
                      {getInitials(activity.user)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-800 leading-snug">
                        <span className="font-semibold">{activity.user === user?.username ? 'You' : activity.user}</span> {activity.action}{" "}
                        {activity.referenceLabel && (
                          <Link to={activity.referenceLink} className="font-bold text-slate-900 hover:underline">
                            {activity.referenceLabel}
                          </Link>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{timeAgo(activity.timestamp)}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold h-fit shrink-0 ${statusStyles[activity.status] || "bg-slate-100 text-slate-700"}`}>
                      {activity.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 py-12">
                <FileSymlink size={40} className="mb-3 text-slate-300" />
                <p>You have no recent activity.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <p className="text-base font-semibold text-slate-900 mb-4 border-b border-slate-100 pb-3">Quick Actions</p>
          <div className="flex flex-col gap-3">
            {canCreateMaterial && (
              <Link to="/material/create" className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-colors group">
                <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600 group-hover:scale-110 transition-transform"><Box size={18} /></div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 text-sm">Create Material</h4>
                  <p className="text-xs text-slate-500">Submit a material request</p>
                </div>
                <Plus size={16} className="text-slate-300 group-hover:text-emerald-500" />
              </Link>
            )}
            
            {canCreateVendor && (
              <Link to="/vendor/create" className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-colors group">
                <div className="bg-purple-100 p-2 rounded-lg text-purple-600 group-hover:scale-110 transition-transform"><Users size={18} /></div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 text-sm">Create Vendor</h4>
                  <p className="text-xs text-slate-500">Onboard a new supplier</p>
                </div>
                <Plus size={16} className="text-slate-300 group-hover:text-purple-500" />
              </Link>
            )}

            {canCreateBOM && (
              <Link to="/bom/create" className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group">
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600 group-hover:scale-110 transition-transform"><Layers size={18} /></div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 text-sm">Create BOM</h4>
                  <p className="text-xs text-slate-500">Define a bill of materials</p>
                </div>
                <Plus size={16} className="text-slate-300 group-hover:text-blue-500" />
              </Link>
            )}

            {!canCreateMaterial && !canCreateVendor && !canCreateBOM && (
              <div className="text-sm text-slate-500 italic text-center py-4">
                No creation permissions assigned.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
