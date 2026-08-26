import React, { useState, useEffect } from "react";
import axios from "axios";
import { Save, UserPlus, X } from "lucide-react";

export default function AdminSettings() {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ username: "", fullName: "", password: "", role: "USER" });
  const [createUserStatus, setCreateUserStatus] = useState("");

  const pages = [
    "Dashboard",
    "Analytics",
    "BOM Create",
    "BOM Upload",
    "BOM Templates",
    "BOM Requests",
    "BOM List",
    "Material Create",
    "Material Sync",
    "Material Requests",
    "Material List",
    "Vendor Create",
    "Vendor Sync",
    "Vendor Requests",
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
        return [...prev, { pageName, accessLevel: level }];
      }
    });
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

  const handleCreateUser = (e) => {
    e.preventDefault();
    setCreateUserStatus("Creating...");
    axios.post("/api/admin/users", newUser)
      .then(res => {
        setCreateUserStatus("User created successfully!");
        fetchUsers();
        setTimeout(() => {
          setIsModalOpen(false);
          setCreateUserStatus("");
          setNewUser({ username: "", fullName: "", password: "", role: "USER" });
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
                  <td className="px-6 py-4 text-right">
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
    </div>
  );
}
