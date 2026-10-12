import React, { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { 
  ChevronDown, 
  LogOut,
  LayoutDashboard,
  Box,
  Layers,
  Users,
  GitBranch,
  ShieldCheck,
  Settings,
  Plus,
  Upload,
  FileText,
  FileSymlink,
  List,
  RefreshCw,
  Clock,
  CheckCircle,
  Database,
  Shield
} from "lucide-react";
import { AuthContext } from "../../context/AuthContext";

export default function Sidebar({ onClose }) {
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

  const MenuItem = ({ label, description, path, pageName, isNested = false, icon: Icon }) => {
    if (pageName && !hasAccess(pageName)) return null;

    return (
      <Link
        to={path}
        onClick={() => onClose?.()}
        className={`flex items-center gap-3 px-3 py-1.5 rounded transition-colors ${
          isNested ? "pl-7 text-xs py-2" : "text-sm"
        } ${
          isActive(path)
            ? "bg-blue-600 text-white font-semibold shadow-sm"
            : "text-gray-700 hover:bg-gray-200"
        }`}
      >
        {Icon && <Icon size={isNested ? 14 : 16} className="shrink-0" />}
        <span className="flex flex-col min-w-0">
          <span className="whitespace-nowrap truncate">{label}</span>
          {description && (
            <span className={`truncate leading-tight mt-0.5 ${
              isActive(path) ? "text-blue-100" : "text-gray-400"
            } text-[10px] font-normal`}>{description}</span>
          )}
        </span>
      </Link>
    );
  };

  const MenuGroup = ({ label, menuKey, pageNames, children, icon: Icon }) => {
    if (pageNames && !hasGroupAccess(pageNames)) return null;

    return (
      <div className="overflow-hidden">
        <button
          onClick={() => toggleMenu(menuKey)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded transition-colors ${
            expandedMenus[menuKey] ? "bg-gray-100 text-gray-900" : "text-gray-700 hover:bg-gray-200"
          }`}
        >
          <div className="flex items-center gap-3 font-medium text-sm overflow-hidden">
            {Icon && <Icon size={16} className={`shrink-0 ${expandedMenus[menuKey] ? "text-blue-600" : "text-gray-500"}`} />}
            <span className="whitespace-nowrap truncate">{label}</span>
          </div>
          <span className={`shrink-0 text-gray-400 transition-transform duration-300 ${expandedMenus[menuKey] ? "rotate-180" : ""}`}>
            <ChevronDown size={14} />
          </span>
        </button>
        <div 
          className={`grid transition-all duration-300 ease-in-out ${
            expandedMenus[menuKey] 
              ? "grid-rows-[1fr] opacity-100 mt-1" 
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="bg-gray-50/80 border-l-2 border-blue-200 ml-4 pl-1 rounded-r-lg space-y-0.5 py-1">
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-64 sm:w-56 md:w-64 bg-white border-r border-gray-300 h-screen flex flex-col shadow-lg shrink-0 transition-all">
      <Link to="/dashboard" onClick={() => onClose?.()} className="flex flex-col items-center gap-1 px-4 py-3 border-b border-gray-300 shrink-0 hover:bg-gray-50 transition-colors">
        <img
          src="/Logo 3-Photoroom.png"
          alt="Alphaxine Logo"
          className="h-20 w-auto object-contain mix-blend-multiply"
        />
        <p className="text-[11px] text-gray-500 font-medium tracking-wide text-center">Master Data Governance Platform</p>
      </Link>

      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        <MenuItem label="Dashboard" path="/dashboard" icon={LayoutDashboard} />

        <MenuGroup 
          label="BOM Management" 
          menuKey="bom" 
          icon={Layers}
          pageNames={["BOM Create", "BOM Upload", "BOM Templates", "BOM Requests", "BOM Requests All", "BOM List"]}
        >
          <MenuItem label="Create BOM" path="/bom/create" pageName="BOM Create" icon={Plus} isNested />
          <MenuItem label="Upload BOM" path="/bom/upload" pageName="BOM Upload" icon={Upload} isNested />
          <MenuItem label="Templates" path="/bom/templates" pageName="BOM Templates" icon={FileText} isNested />
          <MenuItem label="My Change Requests" path="/bom/change-requests" pageName="BOM Requests" icon={FileSymlink} isNested />
          <MenuItem label="All Change Requests" path="/bom/all-change-requests" pageName="BOM Requests All" icon={List} isNested />
          <MenuItem label="BOM List" path="/bom/list" pageName="BOM List" icon={List} isNested />
        </MenuGroup>

        <MenuGroup 
          label="Material Management" 
          menuKey="material" 
          icon={Box}
          pageNames={["Material Create", "Material Sync", "Material Requests", "Material Requests All", "Material List"]}
        >
          <MenuItem label="Create Material" path="/material/create" pageName="Material Create" icon={Plus} isNested />
          <MenuItem label="Material Change Synchronization" path="/material/sync" pageName="Material Sync" icon={RefreshCw} isNested />
          <MenuItem label="My Change Requests" path="/material/change-requests" pageName="Material Requests" icon={FileSymlink} isNested />
          <MenuItem label="All Change Requests" path="/material/all-change-requests" pageName="Material Requests All" icon={List} isNested />
          <MenuItem label="Material List" path="/material/list" pageName="Material List" icon={List} isNested />
        </MenuGroup>

        <MenuGroup 
          label="Vendor Management" 
          menuKey="vendor" 
          icon={Users}
          pageNames={["Vendor Create", "Vendor Sync", "Vendor Requests", "Vendor Requests All", "Vendor List"]}
        >
          <MenuItem label="Create Vendor" path="/vendor/create" pageName="Vendor Create" icon={Plus} isNested />
          <MenuItem label="Vendor Change Synchronization" path="/vendor/sync" pageName="Vendor Sync" icon={RefreshCw} isNested />
          <MenuItem label="My Change Requests" path="/vendor/change-requests" pageName="Vendor Requests" icon={FileSymlink} isNested />
          <MenuItem label="All Change Requests" path="/vendor/all-change-requests" pageName="Vendor Requests All" icon={List} isNested />
          <MenuItem label="Vendor List" path="/vendor/list" pageName="Vendor List" icon={List} isNested />
        </MenuGroup>

        <MenuGroup 
          label="Workflow" 
          menuKey="workflow"
          icon={GitBranch}
          pageNames={["Workflow Pending", "Workflow Completed"]}
        >
          <MenuItem label="Pending Approvals" path="/workflow/pending-approvals" pageName="Workflow Pending" icon={Clock} isNested />
          <MenuItem label="Completed Requests" path="/workflow/completed-requests" pageName="Workflow Completed" icon={CheckCircle} isNested />
        </MenuGroup>

        <MenuGroup 
          label="Governance" 
          menuKey="governance"
          icon={ShieldCheck}
          pageNames={["Governance Rules", "ERP Monitor"]}
        >
          <MenuItem label="Rules" path="/governance/rules" pageName="Governance Rules" icon={FileText} isNested />
          <MenuItem label="ERP Monitor" path="/governance/erp-monitor" pageName="ERP Monitor" icon={Database} isNested />
        </MenuGroup>

        <MenuGroup 
          label="Settings" 
          menuKey="settings"
          icon={Settings}
          pageNames={["Settings General"]}
        >
          <MenuItem label="General Settings" path="/settings" pageName="Settings General" icon={Settings} isNested />
          {user?.role === 'SUPER_ADMIN' && (
            <MenuItem label="Admin Settings" path="/settings/admin" icon={Shield} isNested />
          )}
        </MenuGroup>
      </nav>

      <div className="p-3 border-t border-gray-200 shrink-0 mt-auto bg-gray-50/50">
        <button 
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-xs text-red-600 font-bold border border-red-200 bg-white rounded-lg hover:bg-red-50 hover:border-red-300 transition-all shadow-sm active:scale-95 whitespace-nowrap"
        >
          <LogOut size={14} className="shrink-0" />
          <span>Logout System</span>
        </button>
      </div>
    </div>
  );
}
