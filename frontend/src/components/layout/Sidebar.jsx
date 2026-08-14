import React, { useState } from "react";
import { Link, useLocation } from "react-router";
import { ChevronDown, ChevronRight } from "lucide-react";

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

  const MenuItem = ({ label, path, isNested = false }) => (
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

  const MenuGroup = ({ label, menuKey, children }) => (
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

  return (
    <div className="w-64 bg-white border-r border-gray-300 h-screen overflow-y-auto shadow-lg">
      <div className="p-6 border-b border-gray-300">
        <h2 className="text-2xl font-bold text-blue-600">Alphaxine</h2>
        <p className="text-xs text-gray-500 mt-1">MDG Management System</p>
      </div>

      <nav className="p-4 space-y-2">
        <MenuItem label="Dashboard" path="/" />
        <MenuItem label="Analytics" path="/analytics" />

        <MenuGroup label="BOM Management" menuKey="bom">
          <MenuItem label="Create BOM" path="/bom/create" isNested />
          <MenuItem label="Upload BOM" path="/bom/upload" isNested />
          <MenuItem label="Templates" path="/bom/templates" isNested />
          <MenuItem
            label="My Change Requests"
            path="/bom/change-requests"
            isNested
          />
          <MenuItem label="BOM List" path="/bom/list" isNested />
        </MenuGroup>

        <MenuGroup label="Material Management" menuKey="material">
          <MenuItem label="Create Material" path="/material/create" isNested />
          <MenuItem label="Sync Material List" path="/material/upload" isNested />
          <MenuItem
            label="My Change Requests"
            path="/material/change-requests"
            isNested
          />
          <MenuItem label="Material List" path="/material/list" isNested />
        </MenuGroup>

        <MenuGroup label="Vendor Management" menuKey="vendor">
          <MenuItem label="Create Vendor" path="/vendor/create" isNested />
          <MenuItem label="Sync Vendor List" path="/vendor/upload" isNested />
          <MenuItem
            label="My Change Requests"
            path="/vendor/change-requests"
            isNested
          />
          <MenuItem label="Vendor List" path="/vendor/list" isNested />
        </MenuGroup>

        <MenuGroup label="Workflow" menuKey="workflow">
          <MenuItem
            label="Pending Approvals"
            path="/workflow/pending-approvals"
            isNested
          />
          <MenuItem
            label="Completed Requests"
            path="/workflow/completed-requests"
            isNested
          />
        </MenuGroup>

        <MenuGroup label="Governance" menuKey="governance">
          <MenuItem label="Rules" path="/governance/rules" isNested />
          <MenuItem
            label="ERP Monitor"
            path="/governance/erp-monitor"
            isNested
          />
        </MenuGroup>

        <MenuGroup label="Settings" menuKey="settings">
          <MenuItem label="General Settings" path="/settings" isNested />
        </MenuGroup>
      </nav>
    </div>
  );
}
