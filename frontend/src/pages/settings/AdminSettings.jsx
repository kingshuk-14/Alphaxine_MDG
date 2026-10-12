import React, { useState, useEffect } from "react";
import axios from "axios";
import { Save, UserPlus, X, Filter, Trash2 } from "lucide-react";

export default function AdminSettings() {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ username: "", email: "", fullName: "", password: "", role: "USER" });
  const [createUserStatus, setCreateUserStatus] = useState("");
  const [notificationMethod, setNotificationMethod] = useState("IN_PERSON");

  const [filterModalPage, setFilterModalPage] = useState(null);
  const [tempFilters, setTempFilters] = useState([]);

  const pages = [
    "Dashboard",
    "User Dashboard",
    "BOM Create",
    "BOM Upload",
    "BOM Templates",
    "BOM Requests",
    "BOM Requests All",
    "BOM List",
    "Material Create",
    "Material Sync",
    "Material Requests",
    "Material Requests All",
    "Material List",
    "Vendor Create",
    "Vendor Sync",
    "Vendor Requests",
    "Vendor Requests All",
    "Vendor List",
    "Workflow Pending",
    "Workflow Completed",
    "Governance Rules",
    "ERP Monitor",
    "Settings General",
    "Settings Admin",
  ];

  const fetchUsers = () => {
    axios.get("/api/admin/users")
      .then(res => setUsers(res.data))
      .catch(err => console.error("Failed to load users", err));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (selectedUserId) {
      setIsLoading(true);
      axios.get(`/api/admin/users/${selectedUserId}/permissions`)
        .then(res => {
          setPermissions(res.data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to load permissions", err);
          setIsLoading(false);
        });
    } else {
      setPermissions([]);
    }
  }, [selectedUserId]);

  const handlePermissionChange = (pageName, level) => {
    setPermissions(prev => {
      const existing = prev.find(p => p.pageName === pageName);
      if (existing) {
        return prev.map(p => p.pageName === pageName ? { ...p, accessLevel: level } : p);
      } else {
        return [...prev, { pageName, accessLevel: level, filters: "" }];
      }
    });
  };

  const handleFilterSave = () => {
    const filtersString = tempFilters.join(',');
    setPermissions(prev => {
      const existing = prev.find(p => p.pageName === filterModalPage);
      if (existing) {
        return prev.map(p => p.pageName === filterModalPage ? { ...p, filters: filtersString } : p);
      } else {
        return [...prev, { pageName: filterModalPage, accessLevel: "HIDDEN", filters: filtersString }];
      }
    });
    setFilterModalPage(null);
  };

  const openFilterModal = (pageName) => {
    const p = permissions.find(x => x.pageName === pageName);
    const existingFilters = p?.filters ? p.filters.split(',') : [];
    setTempFilters(existingFilters);
    setFilterModalPage(pageName);
  };

  const toggleTempFilter = (domain) => {
    setTempFilters(prev => 
      prev.includes(domain) ? prev.filter(f => f !== domain) : [...prev, domain]
    );
  };

  const getLevelForPage = (pageName) => {
    const p = permissions.find(x => x.pageName === pageName);
    return p ? p.accessLevel : "HIDDEN"; // Default hidden
  };

  const savePermissions = () => {
    if (!selectedUserId) return;
    setSaveStatus("Saving...");
    axios.put(`/api/admin/users/${selectedUserId}/permissions`, { permissions })
      .then(() => {
        setSaveStatus("Saved successfully!");
        setTimeout(() => setSaveStatus(""), 3000);
      })
      .catch(err => {
        console.error("Failed to save", err);
        setSaveStatus("Error saving.");
      });
  };

  const handleDeleteUser = () => {
    if (!selectedUserId) return;
    if (window.confirm("Are you sure you want to delete this user? This action will disable their account.")) {
      setSaveStatus("Deleting user...");
      axios.delete(`/api/admin/users/${selectedUserId}`)
        .then(() => {
          setSaveStatus("User deleted successfully!");
          setSelectedUserId("");
          fetchUsers();
          setTimeout(() => setSaveStatus(""), 3000);
        })
        .catch(err => {
          console.error("Failed to delete user", err);
          setSaveStatus("Error deleting user.");
        });
    }
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    setCreateUserStatus("Creating...");
    const payload = {
      ...newUser,
      notificationMethod,
      informViaEmail: notificationMethod === "EMAIL",
      loginUrl: window.location.origin
    };
    axios.post("/api/admin/users", payload)
      .then(res => {
        setCreateUserStatus("User created successfully!");
        fetchUsers();
        setTimeout(() => {
          setIsModalOpen(false);
          setCreateUserStatus("");
          setNewUser({ username: "", email: "", fullName: "", password: "", role: "USER" });
          setNotificationMethod("IN_PERSON");
        }, 1500);
      })
      .catch(err => {
        console.error("Failed to create user", err);
        setCreateUserStatus("Error creating user (Username might exist)");
      });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-screen relative">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Admin Settings</h1>
          <p className="text-stone-500 mt-2">Configure page access for users</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-stone-100 text-stone-700 border border-stone-300 font-semibold rounded-lg hover:bg-stone-200 transition shadow-sm"
          >
            <UserPlus size={18} />
            Create User
          </button>
          {selectedUserId && (
            <button
              onClick={savePermissions}
              className="flex items-center gap-2 px-6 py-2.5 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition shadow-sm"
            >
              <Save size={18} />
              Save Changes
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200 mb-8 flex flex-col md:flex-row gap-8">
        <div className="md:w-1/3">
          <h2 className="text-lg font-bold text-stone-900">Select User</h2>
          <p className="text-sm text-stone-500 mt-1">Choose a user to manage their page visibility.</p>
        </div>
        <div className="md:w-2/3">
          <div className="flex gap-2">
            <select 
              className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition bg-white"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">-- Choose a user --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.fullName} ({u.username})</option>
              ))}
            </select>
            
            {selectedUserId && (
              <button
                onClick={handleDeleteUser}
                title="Delete User"
                className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition flex items-center justify-center shrink-0"
              >
                <Trash2 size={20} />
              </button>
            )}
          </div>
          
          {users.length === 0 && (
            <p className="text-xs text-amber-600 mt-2">No users found. Please create a new user.</p>
          )}
        </div>
      </div>

      {saveStatus && (
        <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${saveStatus.includes('Error') ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-emerald-50 border border-emerald-200 text-emerald-800'}`}>
          {saveStatus}
        </div>
      )}

      {selectedUserId && !isLoading && (
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider">Page / Feature</th>
                <th className="px-6 py-4 text-xs font-semibold text-stone-500 uppercase tracking-wider text-right">Access Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {pages.map(page => (
                <tr key={page} className="hover:bg-stone-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-stone-900">{page}</td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                    {(page === 'Workflow Pending' || page === 'Workflow Completed') && (
                      <button 
                        onClick={() => openFilterModal(page)}
                        title="Configure Domain Filters"
                        className="p-1.5 text-stone-500 hover:text-primary hover:bg-stone-100 rounded-md transition"
                      >
                        <Filter size={16} />
                      </button>
                    )}
                    <select 
                      className="px-3 py-1.5 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      value={getLevelForPage(page)}
                      onChange={(e) => handlePermissionChange(page, e.target.value)}
                    >
                      <option value="USE">Use</option>
                      <option value="READ_ONLY">Read Only</option>
                      <option value="HIDDEN">Hidden</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      )}

      {/* Create User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-stone-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-stone-200">
              <h3 className="text-xl font-bold text-stone-900">Register New User</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-600 transition">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({...newUser, fullName: e.target.value})}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  placeholder="e.g. John Doe"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={newUser.username}
                  onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  placeholder="e.g. jdoe123"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  placeholder="e.g. john@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1">Default Password</label>
                <input
                  type="password"
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  placeholder="Temporary password"
                />
                <p className="text-xs text-stone-500 mt-1">User will be forced to change this on their first login.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition bg-white"
                >
                  <option value="USER">User</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">Notification Method</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition select-none ${
                    notificationMethod === 'IN_PERSON' 
                      ? 'border-amber-500 bg-amber-50/60 text-stone-900 font-medium' 
                      : 'border-stone-200 bg-stone-50/40 hover:bg-stone-50 text-stone-600'
                  }`}>
                    <input
                      type="checkbox"
                      checked={notificationMethod === 'IN_PERSON'}
                      onChange={() => setNotificationMethod(notificationMethod === 'IN_PERSON' ? 'EMAIL' : 'IN_PERSON')}
                      className="w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500 accent-amber-600 cursor-pointer"
                    />
                    <div className="text-left">
                      <span className="text-sm block font-medium">Inform in person</span>
                      <span className="text-[11px] text-stone-500 block">Do not send email</span>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition select-none ${
                    notificationMethod === 'EMAIL' 
                      ? 'border-amber-500 bg-amber-50/60 text-stone-900 font-medium' 
                      : 'border-stone-200 bg-stone-50/40 hover:bg-stone-50 text-stone-600'
                  }`}>
                    <input
                      type="checkbox"
                      checked={notificationMethod === 'EMAIL'}
                      onChange={() => setNotificationMethod(notificationMethod === 'EMAIL' ? 'IN_PERSON' : 'EMAIL')}
                      className="w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500 accent-amber-600 cursor-pointer"
                    />
                    <div className="text-left">
                      <span className="text-sm block font-medium">Inform via mail</span>
                      <span className="text-[11px] text-stone-500 block">Send via SMTP</span>
                    </div>
                  </label>
                </div>
              </div>

              {createUserStatus && (
                <div className={`p-3 rounded-lg text-sm font-medium ${createUserStatus.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
                  {createUserStatus}
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-stone-600 font-medium hover:bg-stone-100 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 text-white font-medium hover:bg-amber-700 rounded-lg transition"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Domain Filter Modal */}
      {filterModalPage && (
        <div className="fixed inset-0 bg-stone-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-stone-200">
              <div>
                <h3 className="text-xl font-bold text-stone-900">Domain Filters</h3>
                <p className="text-xs text-stone-500 mt-1">{filterModalPage}</p>
              </div>
              <button onClick={() => setFilterModalPage(null)} className="text-stone-400 hover:text-stone-600 transition">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <p className="text-sm text-stone-600 mb-4">Select the domains this user should see (leave all unchecked to see all domains by default).</p>
              
              {['BOM', 'MATERIAL', 'VENDOR'].map(domain => (
                <label key={domain} className="flex items-center gap-3 cursor-pointer p-2 hover:bg-stone-50 rounded-lg border border-transparent hover:border-stone-200 transition">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 text-primary rounded border-stone-300 focus:ring-primary"
                    checked={tempFilters.includes(domain)}
                    onChange={() => toggleTempFilter(domain)}
                  />
                  <span className="text-sm font-medium text-stone-800">{domain}</span>
                </label>
              ))}
            </div>
            <div className="p-6 bg-stone-50 border-t border-stone-200 flex justify-end gap-3">
              <button 
                onClick={() => setFilterModalPage(null)}
                className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-stone-900"
              >
                Cancel
              </button>
              <button 
                onClick={handleFilterSave}
                className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
