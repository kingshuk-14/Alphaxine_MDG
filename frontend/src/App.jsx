import React, { useEffect, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";

// Pages
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import CreateBOM from "./pages/bom/CreateBOM";
import UploadBOM from "./pages/bom/UploadBOM";
import BOMChangeRequests from "./pages/bom/BOMChangeRequests";
import BOMList from "./pages/bom/BOMList";
import TemplateManagement from "./pages/bom/TemplateManagement";
import CreateMaterial from "./pages/material/CreateMaterial";
import SyncMaterial from "./pages/material/SyncMaterial";
import MaterialChangeRequests from "./pages/material/MaterialChangeRequests";
import MaterialList from "./pages/material/MaterialList";
import CreateVendor from "./pages/vendor/CreateVendor";
import SyncVendor from "./pages/vendor/SyncVendor";
import VendorChangeRequests from "./pages/vendor/VendorChangeRequests";
import VendorList from "./pages/vendor/VendorList";
import PendingApprovals from "./pages/workflow/PendingApprovals";
import CompletedRequests from "./pages/workflow/CompletedRequests";
import ChangeDocuments from "./pages/workflow/ChangeDocuments";
import Rules from "./pages/governance/Rules";
import RuleManagement from "./pages/settings/RuleManagement";
import ErpMonitor from "./pages/governance/ErpMonitor";
import Settings from "./pages/Settings";
import AdminSettings from "./pages/settings/AdminSettings";
import Login from "./pages/Login";
import { AuthProvider, AuthContext } from "./context/AuthContext";

// Styles
import "./styles/globals.css";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) {
        window.location.reload();
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
};

const ProtectedAdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user || user.role !== 'SUPER_ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
};

// Route protection based on specific page permission
const PermissionRoute = ({ children, pageName }) => {
  const { user, permissions, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  
  // Super admin can access everything
  if (user.role === 'SUPER_ADMIN') return <>{children}</>;
  
  // Standard user needs specific permission
  const hasAccess = permissions[pageName] !== 'HIDDEN' && permissions[pageName] !== undefined;
  if (!hasAccess) return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
};

const TitleUpdater = () => {
  const location = useLocation();

  useEffect(() => {
    const titleMap = {
      "/": "Alphaxine",
      "/dashboard": "Dashboard",
      "/analytics": "Analytics",
      "/bom/create": "Create BOM",
      "/bom/upload": "Upload BOM",
      "/bom/templates": "BOM Templates",
      "/bom/change-requests": "BOM Change Requests",
      "/bom/list": "BOM List",
      "/material/create": "Create Material",
      "/material/sync": "Sync Material",
      "/material/change-requests": "Material Change Requests",
      "/material/list": "Material List",
      "/vendor/create": "Create Vendor",
      "/vendor/sync": "Sync Vendor",
      "/vendor/change-requests": "Vendor Change Requests",
      "/vendor/list": "Vendor List",
      "/workflow/pending-approvals": "Pending Approvals",
      "/workflow/completed-requests": "Completed Requests",
      "/workflow/change-documents": "Change Documents",
      "/governance/rules": "Rule Management",
      "/governance/erp-monitor": "ERP Monitor",
      "/settings": "Settings",
      "/settings/admin": "Admin Settings",
      "/login": "Login",
    };

    document.title = titleMap[location.pathname] || "Alphaxine - MDG Platform";
  }, [location]);

  return null;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <TitleUpdater />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute><></></ProtectedRoute>}>
            <Route path="/dashboard" element={<PermissionRoute pageName="Dashboard"><Dashboard /></PermissionRoute>} />
            <Route path="/analytics" element={<PermissionRoute pageName="Analytics"><Analytics /></PermissionRoute>} />
            
            <Route path="/bom/create" element={<PermissionRoute pageName="BOM Create"><CreateBOM /></PermissionRoute>} />
            <Route path="/bom/upload" element={<PermissionRoute pageName="BOM Upload"><UploadBOM /></PermissionRoute>} />
            <Route path="/bom/templates" element={<PermissionRoute pageName="BOM Templates"><TemplateManagement /></PermissionRoute>} />
            <Route path="/bom/change-requests" element={<PermissionRoute pageName="BOM Requests"><BOMChangeRequests /></PermissionRoute>} />
            <Route path="/bom/list" element={<PermissionRoute pageName="BOM List"><BOMList /></PermissionRoute>} />
            
            <Route path="/material/create" element={<PermissionRoute pageName="Material Create"><CreateMaterial /></PermissionRoute>} />
            <Route path="/material/sync" element={<PermissionRoute pageName="Material Sync"><SyncMaterial /></PermissionRoute>} />
            <Route path="/material/change-requests" element={<PermissionRoute pageName="Material Requests"><MaterialChangeRequests /></PermissionRoute>} />
            <Route path="/material/list" element={<PermissionRoute pageName="Material List"><MaterialList /></PermissionRoute>} />
            
            <Route path="/vendor/create" element={<PermissionRoute pageName="Vendor Create"><CreateVendor /></PermissionRoute>} />
            <Route path="/vendor/sync" element={<PermissionRoute pageName="Vendor Sync"><SyncVendor /></PermissionRoute>} />
            <Route path="/vendor/change-requests" element={<PermissionRoute pageName="Vendor Requests"><VendorChangeRequests /></PermissionRoute>} />
            <Route path="/vendor/list" element={<PermissionRoute pageName="Vendor List"><VendorList /></PermissionRoute>} />
            
            <Route path="/workflow/pending-approvals" element={<PermissionRoute pageName="Workflow Pending"><PendingApprovals /></PermissionRoute>} />
            <Route path="/workflow/completed-requests" element={<PermissionRoute pageName="Workflow Completed"><CompletedRequests /></PermissionRoute>} />
            <Route path="/workflow/change-documents" element={<ChangeDocuments />} />
            
            <Route path="/governance/rules" element={<PermissionRoute pageName="Governance Rules"><RuleManagement /></PermissionRoute>} />
            <Route path="/governance/erp-monitor" element={<PermissionRoute pageName="ERP Monitor"><ErpMonitor /></PermissionRoute>} />
            
            <Route path="/settings" element={<PermissionRoute pageName="Settings General"><Settings /></PermissionRoute>} />
            <Route path="/settings/admin" element={<ProtectedAdminRoute><AdminSettings /></ProtectedAdminRoute>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
