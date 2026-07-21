import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router";
import Layout from "./components/layout/Layout";

// Pages
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import CreateBOM from "./pages/bom/CreateBOM";
import UploadBOM from "./pages/bom/UploadBOM";
import BOMChangeRequests from "./pages/bom/BOMChangeRequests";
import BOMList from "./pages/bom/BOMList";
import BOMTemplates from "./pages/bom/BOMTemplates";
import TemplateManagement from "./pages/bom/TemplateManagement";
import CreateMaterial from "./pages/material/CreateMaterial";
import UploadMaterial from "./pages/material/UploadMaterial";
import MaterialChangeRequests from "./pages/material/MaterialChangeRequests";
import MaterialList from "./pages/material/MaterialList";
import CreateVendor from "./pages/vendor/CreateVendor";
import UploadVendor from "./pages/vendor/UploadVendor";
import VendorChangeRequests from "./pages/vendor/VendorChangeRequests";
import VendorList from "./pages/vendor/VendorList";
import PendingApprovals from "./pages/workflow/PendingApprovals";
import CompletedRequests from "./pages/workflow/CompletedRequests";
import ChangeDocuments from "./pages/workflow/ChangeDocuments";
import Rules from "./pages/governance/Rules";
import ErpMonitor from "./pages/governance/ErpMonitor";
import Settings from "./pages/Settings";

// Styles
import "./styles/globals.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          {/* BOM Management Routes */}
          <Route path="/bom/create" element={<CreateBOM />} />
          <Route path="/bom/upload" element={<UploadBOM />} />
          <Route path="/bom/templates" element={<BOMTemplates />} />{" "}
          {/* ── NEW ── */}
          <Route path="/bom/change-requests" element={<BOMChangeRequests />} />
          <Route path="/bom/list" element={<BOMList />} />
          <Route path="/bom/template-management" element={<TemplateManagement />} />
          {/* Material Management Routes */}
          <Route path="/material/create" element={<CreateMaterial />} />
          <Route path="/material/upload" element={<UploadMaterial />} />
          <Route
            path="/material/change-requests"
            element={<MaterialChangeRequests />}
          />
          <Route path="/material/list" element={<MaterialList />} />
          {/* Vendor Management Routes */}
          <Route path="/vendor/create" element={<CreateVendor />} />
          <Route path="/vendor/upload" element={<UploadVendor />} />
          <Route
            path="/vendor/change-requests"
            element={<VendorChangeRequests />}
          />
          <Route path="/vendor/list" element={<VendorList />} />
          {/* Workflow Routes */}
          <Route
            path="/workflow/pending-approvals"
            element={<PendingApprovals />}
          />
          <Route
            path="/workflow/completed-requests"
            element={<CompletedRequests />}
          />
          <Route
            path="/workflow/change-documents"
            element={<ChangeDocuments />}
          />
          {/* Governance Routes */}
          <Route path="/governance/rules" element={<Rules />} />
          <Route path="/governance/erp-monitor" element={<ErpMonitor />} />
          {/* Settings Route */}
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
