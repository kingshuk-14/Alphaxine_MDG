import React, { useEffect, useContext, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import { AuthProvider, AuthContext } from "./context/AuthContext";

// Lazy-loaded Pages for reduced initial memory footprint and fast code-splitting
const LandingPage = lazy(() => import("./pages/LandingPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CreateBOM = lazy(() => import("./pages/bom/CreateBOM"));
const UploadBOM = lazy(() => import("./pages/bom/UploadBOM"));
const BOMChangeRequests = lazy(() => import("./pages/bom/BOMChangeRequests"));
const AllBOMChangeRequests = lazy(() => import("./pages/bom/AllBOMChangeRequests"));
const BOMList = lazy(() => import("./pages/bom/BOMList"));
const TemplateManagement = lazy(() => import("./pages/bom/TemplateManagement"));
const CreateMaterial = lazy(() => import("./pages/material/CreateMaterial"));
const SyncMaterial = lazy(() => import("./pages/material/SyncMaterial"));
const MaterialChangeRequests = lazy(() => import("./pages/material/MaterialChangeRequests"));
const AllMaterialChangeRequests = lazy(() => import("./pages/material/AllMaterialChangeRequests"));
const MaterialList = lazy(() => import("./pages/material/MaterialList"));
const CreateVendor = lazy(() => import("./pages/vendor/CreateVendor"));
const SyncVendor = lazy(() => import("./pages/vendor/SyncVendor"));
const VendorChangeRequests = lazy(() => import("./pages/vendor/VendorChangeRequests"));
const AllVendorChangeRequests = lazy(() => import("./pages/vendor/AllVendorChangeRequests"));
const VendorList = lazy(() => import("./pages/vendor/VendorList"));
const PendingApprovals = lazy(() => import("./pages/workflow/PendingApprovals"));
const CompletedRequests = lazy(() => import("./pages/workflow/CompletedRequests"));
const ChangeDocuments = lazy(() => import("./pages/workflow/ChangeDocuments"));
const RuleManagement = lazy(() => import("./pages/settings/RuleManagement"));
const ErpMonitor = lazy(() => import("./pages/governance/ErpMonitor"));
const Settings = lazy(() => import("./pages/Settings"));
const AdminSettings = lazy(() => import("./pages/settings/AdminSettings"));
const Login = lazy(() => import("./pages/Login"));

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
      "/bom/create": "Create BOM",
      "/bom/upload": "Upload BOM",
      "/bom/templates": "BOM Templates",
      "/bom/change-requests": "My BOM Change Requests",
      "/bom/all-change-requests": "All BOM Change Requests",
      "/bom/list": "BOM List",
      "/material/create": "Create Material",
      "/material/sync": "Sync Material",
      "/material/change-requests": "My Material Change Requests",
      "/material/all-change-requests": "All Material Change Requests",
      "/material/list": "Material List",
      "/vendor/create": "Create Vendor",
      "/vendor/sync": "Sync Vendor",
      "/vendor/change-requests": "My Vendor Change Requests",
      "/vendor/all-change-requests": "All Vendor Change Requests",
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
        <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh] text-slate-500 text-sm">Loading...</div>}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            
            <Route element={<ProtectedRoute><></></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              
              <Route path="/bom/create" element={<PermissionRoute pageName="BOM Create"><CreateBOM /></PermissionRoute>} />
              <Route path="/bom/upload" element={<PermissionRoute pageName="BOM Upload"><UploadBOM /></PermissionRoute>} />
              <Route path="/bom/templates" element={<PermissionRoute pageName="BOM Templates"><TemplateManagement /></PermissionRoute>} />
              <Route path="/bom/change-requests" element={<PermissionRoute pageName="BOM Requests"><BOMChangeRequests /></PermissionRoute>} />
              <Route path="/bom/all-change-requests" element={<PermissionRoute pageName="BOM Requests All"><AllBOMChangeRequests /></PermissionRoute>} />
              <Route path="/bom/list" element={<PermissionRoute pageName="BOM List"><BOMList /></PermissionRoute>} />
              
              <Route path="/material/create" element={<PermissionRoute pageName="Material Create"><CreateMaterial /></PermissionRoute>} />
              <Route path="/material/sync" element={<PermissionRoute pageName="Material Sync"><SyncMaterial /></PermissionRoute>} />
              <Route path="/material/change-requests" element={<PermissionRoute pageName="Material Requests"><MaterialChangeRequests /></PermissionRoute>} />
              <Route path="/material/all-change-requests" element={<PermissionRoute pageName="Material Requests All"><AllMaterialChangeRequests /></PermissionRoute>} />
              <Route path="/material/list" element={<PermissionRoute pageName="Material List"><MaterialList /></PermissionRoute>} />
              
              <Route path="/vendor/create" element={<PermissionRoute pageName="Vendor Create"><CreateVendor /></PermissionRoute>} />
              <Route path="/vendor/sync" element={<PermissionRoute pageName="Vendor Sync"><SyncVendor /></PermissionRoute>} />
              <Route path="/vendor/change-requests" element={<PermissionRoute pageName="Vendor Requests"><VendorChangeRequests /></PermissionRoute>} />
              <Route path="/vendor/all-change-requests" element={<PermissionRoute pageName="Vendor Requests All"><AllVendorChangeRequests /></PermissionRoute>} />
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
        </Suspense>
      </Router>
    </AuthProvider>
  );
}
