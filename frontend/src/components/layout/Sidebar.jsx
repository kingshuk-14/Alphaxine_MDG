import React, { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ChevronDown, ChevronRight, LogOut } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";

export default function Sidebar() {
  const [expandedMenus, setExpandedMenus] = useState({
    bom: false,
    material: false,
    vendor: false,
    workflow: false,
    governance: false,
    settings: false,
  });
  const location = useLocation();
  const navigate = useNavigate();
  const { user, permissions, logout } = useContext(AuthContext);

  const toggleMenu = (menu) => {
    setExpandedMenus((prev) => {
      const isCurrentlyOpen = prev[menu];
      return {
        bom: false,
        material: false,
        vendor: false,
        workflow: false,
        governance: false,
        settings: false,
        [menu]: !isCurrentlyOpen
      };
    });
  };

  const isActive = (path) => location.pathname === path;

  // Helper to check if a specific page is visible
  const hasAccess = (pageName) => {
    if (user?.role === 'SUPER_ADMIN') return true;
    return permissions[pageName] !== 'HIDDEN' && permissions[pageName] !== undefined;
  };

  // Helper to check if a group should be visible
  const hasGroupAccess = (pageNames) => {
    if (user?.role === 'SUPER_ADMIN') return true;
    return pageNames.some(page => permissions[page] !== 'HIDDEN' && permissions[page] !== undefined);
  };

  const MenuItem = ({ label, path, pageName, isNested = false }) => {
    if (pageName && !hasAccess(pageName)) return null;

    return (
      <Link
        to={path}
        className={`block px-4 py-2 rounded transition-colors ${
          isNested ? "pl-8 text-sm" : "text-base"
        } ${
          isActive(path)
            ? "bg-blue-600 text-white font-semibold"
            : "text-gray-700 hover:bg-gray-200"
        }`}
      >
        {label}
      </Link>
    );
  };

  const MenuGroup = ({ label, menuKey, pageNames, children }) => {
    if (pageNames && !hasGroupAccess(pageNames)) return null;

    return (
      <div>
        <button
          onClick={() => toggleMenu(menuKey)}
          className="w-full flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-200 rounded transition-colors"
        >
          <span className="font-medium">{label}</span>
          <span className="text-lg">{expandedMenus[menuKey] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</span>
        </button>
        {expandedMenus[menuKey] && (
          <div className="bg-gray-50 border-l-2 border-gray-300">{children}</div>
        )}
      </div>
    );
  };

  return (
    <div className="w-64 bg-white border-r border-gray-300 h-screen flex flex-col shadow-lg">
      <Link to="/dashboard" className="block p-6 border-b border-gray-300 shrink-0 hover:bg-gray-50 transition-colors">
        <h2 className="text-2xl font-bold text-red-700">Alphaxine</h2>
        <p className="text-xs text-gray-500 mt-1">MDG Management System</p>
      </Link>

      <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
        <MenuItem label="Dashboard" path="/dashboard" pageName="Dashboard" />
        <MenuItem label="Analytics" path="/analytics" pageName="Analytics" />

        <MenuGroup 
          label="BOM Management" 
          menuKey="bom" 
          pageNames={["BOM Create", "BOM Upload", "BOM Templates", "BOM Requests", "BOM List"]}
        >
          <MenuItem label="Create BOM" path="/bom/create" pageName="BOM Create" isNested />
          <MenuItem label="Upload BOM" path="/bom/upload" pageName="BOM Upload" isNested />
          <MenuItem label="Templates" path="/bom/templates" pageName="BOM Templates" isNested />
          <MenuItem label="My Change Requests" path="/bom/change-requests" pageName="BOM Requests" isNested />
          <MenuItem label="BOM List" path="/bom/list" pageName="BOM List" isNested />
        </MenuGroup>

        <MenuGroup 
          label="Material Management" 
          menuKey="material"
          pageNames={["Material Create", "Material Sync", "Material Requests", "Material List"]}
        >
          <MenuItem label="Create Material" path="/material/create" pageName="Material Create" isNested />
          <MenuItem label="Sync Material List" path="/material/sync" pageName="Material Sync" isNested />
          <MenuItem label="My Change Requests" path="/material/change-requests" pageName="Material Requests" isNested />
          <MenuItem label="Material List" path="/material/list" pageName="Material List" isNested />
        </MenuGroup>

        <MenuGroup 
          label="Vendor Management" 
          menuKey="vendor"
          pageNames={["Vendor Create", "Vendor Sync", "Vendor Requests", "Vendor List"]}
        >
          <MenuItem label="Create Vendor" path="/vendor/create" pageName="Vendor Create" isNested />
          <MenuItem label="Sync Vendor List" path="/vendor/sync" pageName="Vendor Sync" isNested />
          <MenuItem label="My Change Requests" path="/vendor/change-requests" pageName="Vendor Requests" isNested />
          <MenuItem label="Vendor List" path="/vendor/list" pageName="Vendor List" isNested />
        </MenuGroup>

        <MenuGroup 
          label="Workflow" 
          menuKey="workflow"
          pageNames={["Workflow Pending", "Workflow Completed"]}
        >
          <MenuItem label="Pending Approvals" path="/workflow/pending-approvals" pageName="Workflow Pending" isNested />
          <MenuItem label="Completed Requests" path="/workflow/completed-requests" pageName="Workflow Completed" isNested />
        </MenuGroup>

        <MenuGroup 
          label="Governance" 
          menuKey="governance"
          pageNames={["Governance Rules", "ERP Monitor"]}
        >
          <MenuItem label="Rules" path="/governance/rules" pageName="Governance Rules" isNested />
          <MenuItem label="ERP Monitor" path="/governance/erp-monitor" pageName="ERP Monitor" isNested />
        </MenuGroup>

        <MenuGroup 
          label="Settings" 
          menuKey="settings"
          pageNames={["Settings General"]}
        >
          <MenuItem label="General Settings" path="/settings" pageName="Settings General" isNested />
          {user?.role === 'SUPER_ADMIN' && (
            <MenuItem label="Admin Settings" path="/settings/admin" isNested />
          )}
        </MenuGroup>
      </nav>

      <div className="p-4 border-t border-gray-200 shrink-0 mt-auto">
        <button 
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 font-medium rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
