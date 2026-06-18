import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  Download,
  File,
  Eye,
  AlertCircle,
  ChevronRight,
  FileText,
  CheckCircle,
  Sparkles,
} from "lucide-react";
import { bomTemplateAPI } from "../../utils/bomTemplateAPI";
import { bomUploadAPI } from "../../utils/bomUploadAPI";

// ─── Field type badge (same as BOMTemplates page) ───────────────────────────
const FieldTypeBadge = ({ type }) => {
  const colours = {
    TEXT: "bg-blue-50 text-blue-700",
    NUMBER: "bg-purple-50 text-purple-700",
    DATE: "bg-yellow-50 text-yellow-700",
    BOOLEAN: "bg-green-50 text-green-700",
    DROPDOWN: "bg-orange-50 text-orange-700",
  };
  return (
    <span
      className={`text-xs font-bold px-2 py-0.5 rounded-md ${colours[type] || "bg-gray-100 text-gray-600"}`}
    >
      {type}
    </span>
  );
};

export default function UploadBOM() {
  // ── Template picker state ──────────────────────────────────────────────────
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templateStep, setTemplateStep] = useState("pick"); // 'pick' | 'upload'

  // ── Existing upload state (unchanged) ─────────────────────────────────────
  const [uploadRequest, setUploadRequest] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  // ── Phase 4A: extraction result state ──────────────────────────────────────
  const [extractionResult, setExtractionResult] = useState(null);
  const [extractionLoading, setExtractionLoading] = useState(false);
  const [description, setDescription] = useState("");

  // ── Load templates on mount ────────────────────────────────────────────────
  useEffect(() => {
    loadTemplates();
    fetchAllUploadedFiles();
  }, []);

  const loadTemplates = async () => {
    setTemplatesLoading(true);
    try {
      const res = await bomTemplateAPI.getAllTemplates();
      if (res.success) setTemplates(res.data || []);
    } catch (err) {
      console.warn("Could not load BOM templates:", err.message);
    } finally {
      setTemplatesLoading(false);
    }
  };

  // When dropdown selection changes, find the full template object
  const handleTemplateSelect = (id) => {
    setSelectedTemplateId(id);
    const found = templates.find((t) => String(t.id) === String(id));
    setSelectedTemplate(found || null);
  };

  // Confirm template selection (or skip) — move to upload step
  const handleConfirmTemplate = () => {
    setError("");
    setTemplateStep("upload");
  };

  // Go back to template picker
  const handleBackToPicker = () => {
    setTemplateStep("pick");
    setError("");
    setSuccess("");
  };

  // ── Existing fetch files (unchanged) ──────────────────────────────────────
  const fetchAllUploadedFiles = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/bom/uploads/all-files");
      if (!response.ok) {
        console.warn("BOM uploads API not ready:", response.status);
        setUploadedFiles([]);
        return;
      }
      const data = await response.json();
      if (data.success) setUploadedFiles(data.data || []);
    } catch (err) {
      console.warn("BOM uploads not available yet");
      setUploadedFiles([]);
    } finally {
      setLoading(false);
    }
  };

  // ── Existing upload request creation (unchanged) ──────────────────────────
  const createUploadRequest = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/bom/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          description: description || "BOM Upload Request",
          requestedBy: "CurrentUser",
        }),
      });
      if (!response.ok) {
        setError("Error creating upload request: " + response.statusText);
        return;
      }
      const data = await response.json();
      if (data.id) {
        setUploadRequest(data);
        setSuccess("Upload request created successfully");
      } else if (data.success === false) {
        setError(data.message || "Failed to create upload request");
      }
    } catch (err) {
      setError("Error creating upload request: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── File drop / input handlers (unchanged) ────────────────────────────────
  const handleFileDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) handleFileUpload(files[0]);
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0)
      handleFileUpload(e.target.files[0]);
  };

  const handleFileUpload = async (file) => {
    if (!uploadRequest) {
      try {
        setLoading(true);
        setError("");
        const response = await fetch("/api/bom/uploads", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            description: description || "Direct File Upload",
            requestedBy: "CurrentUser",
          }),
        });
        if (!response.ok) {
          setError("Failed to create upload request. Please try again.");
          return;
        }
        const data = await response.json();
        if (data.success === false) {
          setError(data.message || "Failed to create upload request");
          return;
        }
        if (!data.id && !data.data?.id) {
          setError("Invalid response from server");
          return;
        }
        const requestId = data.id || data.data?.id;
        await uploadFileToRequest(file, requestId);
      } catch (err) {
        setError("Error: " + err.message);
      } finally {
        setLoading(false);
      }
      return;
    }
    await uploadFileToRequest(file, uploadRequest.id);
  };

  // ── Core upload — now sends templateId alongside file ─────────────────────
  const uploadFileToRequest = async (file, requestId) => {
    if (!file.name.endsWith(".pdf")) {
      setError("Only PDF files are allowed");
      return;
    }
    if (file.size > 10485760) {
      setError("File size exceeds 10MB limit");
      return;
    }
    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("uploadedBy", "CurrentUser");
      // ── NEW: send selected templateId with the file ──
      if (selectedTemplate) {
        formData.append("templateId", String(selectedTemplate.id));
      }

      const response = await fetch(`/api/bom/uploads/${requestId}/files`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        setSuccess(
          selectedTemplate
            ? `✓ File uploaded successfully with template: ${selectedTemplate.templateName}`
            : "✓ File uploaded successfully (no template — uploaded as-is)",
        );
        fetchAllUploadedFiles();
        setUploadRequest(null);
        setDescription("");

        // ── NEW: if a template was used, fetch OCR extraction results ──
        const uploadedFileId = data.data?.id;
        if (selectedTemplate && uploadedFileId) {
          fetchExtractionResult(uploadedFileId);
        } else {
          setExtractionResult(null);
        }
      } else {
        setError(data.message || "Upload failed");
      }
    } catch (err) {
      setError("Error uploading file: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  // ── Phase 4A: fetch OCR-extracted + mapped field values ───────────────────
  const fetchExtractionResult = async (fileUploadId) => {
    setExtractionLoading(true);
    setExtractionResult(null);
    try {
      const res = await bomUploadAPI.getExtractionResult(fileUploadId);
      if (res.success) {
        setExtractionResult(res.data);
      }
    } catch (err) {
      console.warn("Could not fetch extraction result:", err.message);
    } finally {
      setExtractionLoading(false);
    }
  };

  // ── Download template (unchanged) ─────────────────────────────────────────
  const downloadTemplate = () => {
    const content =
      "BOM Template\nPart Number,Part Name,Description,Quantity,UOM\n";
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(content),
    );
    element.setAttribute("download", "BOM-Template.csv");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upload BOM</h1>
          <p className="text-gray-600 text-sm mt-2">
            Upload a BOM file and let the system automatically process your
            request
          </p>
        </div>

        {/* ── Step breadcrumb ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-2 mb-6 text-sm font-medium">
          <span
            className={`px-3 py-1 rounded-full ${templateStep === "pick" ? "bg-red-600 text-white" : "bg-green-100 text-green-700"}`}
          >
            {templateStep === "pick" ? (
              "1"
            ) : (
              <CheckCircle size={14} className="inline" />
            )}{" "}
            Select Template
          </span>
          <ChevronRight size={16} className="text-gray-400" />
          <span
            className={`px-3 py-1 rounded-full ${templateStep === "upload" ? "bg-red-600 text-white" : "bg-gray-100 text-gray-400"}`}
          >
            2 Upload File
          </span>
        </div>

        {/* Error / success banners */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <AlertCircle size={20} /> {error}
          </div>
        )}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            STEP 1 — SELECT TEMPLATE
        ════════════════════════════════════════════════════════════════ */}
        {templateStep === "pick" && (
          <div className="grid gap-6">
            <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <FileText size={22} className="text-red-600" />
                <h2 className="text-lg font-bold text-gray-900">
                  Select a BOM Template
                </h2>
              </div>
              <p className="text-gray-500 text-sm mb-6">
                Choose the template that matches your BOM file's structure. The
                template fields define which columns will be mapped from your
                uploaded file.
              </p>

              {templatesLoading ? (
                <div className="flex items-center gap-3 text-gray-400 py-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-b-2 border-red-600" />
                  Loading templates…
                </div>
              ) : templates.length === 0 ? (
                <>
                  <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-4 rounded-lg text-sm mb-6">
                    No BOM templates found. You can{" "}
                    <a href="/bom/templates" className="font-bold underline">
                      create a template
                    </a>{" "}
                    for automatic column mapping, or continue without one.
                  </div>
                  <div className="flex justify-end">
                    <button
                      onClick={handleConfirmTemplate}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-white bg-red-600 hover:bg-red-700 active:scale-95 transition-colors"
                    >
                      Continue without Template <ChevronRight size={16} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Dropdown */}
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Template{" "}
                      <span className="text-gray-400 text-xs font-normal">
                        (optional)
                      </span>
                    </label>
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => handleTemplateSelect(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-red-200 focus:border-red-400 outline-none bg-white"
                    >
                      <option value="">
                        — No template (upload without column mapping) —
                      </option>
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.templateName}
                        </option>
                      ))}
                    </select>
                    {!selectedTemplate && (
                      <p className="text-xs text-gray-400 mt-2">
                        No template selected — your file will be uploaded as-is,
                        without automatic column mapping.
                      </p>
                    )}
                  </div>

                  {/* Template field preview */}
                  {selectedTemplate && (
                    <div className="mb-6">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                        Fields in this template — your file must contain these
                        columns
                      </p>
                      {selectedTemplate.description && (
                        <p className="text-sm text-gray-500 mb-3 italic">
                          {selectedTemplate.description}
                        </p>
                      )}
                      <div className="border border-gray-100 rounded-xl overflow-hidden">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-gray-50 border-b border-gray-100">
                            <tr className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                              <th className="px-5 py-3">#</th>
                              <th className="px-5 py-3">Field Name</th>
                              <th className="px-5 py-3">Type</th>
                              <th className="px-5 py-3">Required</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {[...(selectedTemplate.fields || [])]
                              .sort((a, b) => a.sortOrder - b.sortOrder)
                              .map((field, idx) => (
                                <tr
                                  key={field.id ?? idx}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-5 py-3 text-gray-400 font-mono text-xs">
                                    {field.sortOrder ?? idx + 1}
                                  </td>
                                  <td className="px-5 py-3 font-semibold text-gray-800">
                                    {field.fieldName}
                                  </td>
                                  <td className="px-5 py-3">
                                    <FieldTypeBadge type={field.fieldType} />
                                  </td>
                                  <td className="px-5 py-3">
                                    {field.required ? (
                                      <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                                        Required
                                      </span>
                                    ) : (
                                      <span className="text-xs text-gray-400">
                                        Optional
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      onClick={handleConfirmTemplate}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-white bg-red-600 hover:bg-red-700 active:scale-95 transition-colors"
                    >
                      {selectedTemplate
                        ? "Continue to Upload"
                        : "Continue without Template"}{" "}
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            STEP 2 — UPLOAD FILE (existing UI, unchanged)
        ════════════════════════════════════════════════════════════════ */}
        {templateStep === "upload" && (
          <div className="grid gap-6">
            {/* Selected template info bar (or "no template" notice) */}
            {selectedTemplate ? (
              <div className="bg-green-50 border border-green-200 rounded-lg px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle size={18} className="text-green-600" />
                  <div>
                    <span className="text-sm font-bold text-green-800">
                      Template selected:{" "}
                    </span>
                    <span className="text-sm text-green-700">
                      {selectedTemplate.templateName}
                    </span>
                    <span className="text-xs text-green-600 ml-2">
                      ({selectedTemplate.fields?.length || 0} fields)
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleBackToPicker}
                  className="text-xs text-green-700 underline font-semibold hover:text-green-900"
                >
                  Change template
                </button>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertCircle size={18} className="text-gray-400" />
                  <span className="text-sm text-gray-600">
                    No template selected — uploading without automatic column
                    mapping
                  </span>
                </div>
                <button
                  onClick={handleBackToPicker}
                  className="text-xs text-gray-600 underline font-semibold hover:text-gray-900"
                >
                  Select a template
                </button>
              </div>
            )}

            {/* Download Template Section (unchanged) */}
            <div className="bg-white rounded-lg shadow p-6 border border-red-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Download template
              </h2>
              <p className="text-gray-600 text-sm mb-6">
                Download the BOM template file to ensure your data is in the
                correct format
              </p>
              <button
                onClick={downloadTemplate}
                className="inline-flex items-center gap-2 px-4 py-3 border-2 border-red-600 text-red-600 rounded-lg hover:bg-red-50 font-semibold transition-colors"
              >
                <Download size={20} />
                Download BOM template
              </button>
            </div>

            {/* Upload Section (unchanged) */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Upload PDF File
              </h2>
              <p className="text-gray-600 text-sm mb-6">
                Select and upload a PDF file. It will be submitted for approval
                and stored.
              </p>

              <div className="mb-6 space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Enter description for this upload"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>

              <div
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  dragActive
                    ? "border-red-600 bg-red-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
                onDragEnter={() => setDragActive(true)}
                onDragLeave={() => setDragActive(false)}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={handleFileDrop}
              >
                <Upload size={48} className="mx-auto mb-4 text-gray-400" />
                <p className="text-gray-700 font-semibold mb-1">
                  Drag and drop your PDF here, or{" "}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-red-600 font-bold hover:underline"
                    disabled={uploading}
                  >
                    browse to select a file
                  </button>
                </p>
                <p className="text-gray-500 text-sm">
                  Supported format: PDF | Maximum file size: 10MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileInput}
                  disabled={uploading}
                  className="hidden"
                />
              </div>

              {uploading && (
                <div className="mt-6 flex items-center justify-center gap-3 text-gray-600">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-b-2 border-red-600" />
                  <span className="font-semibold">Uploading file…</span>
                </div>
              )}
            </div>

            {/* ── Phase 4A: OCR Extraction Results ──────────────────────────── */}
            {(extractionLoading || extractionResult) && (
              <div className="bg-white rounded-lg shadow p-6 border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={20} className="text-purple-600" />
                  <h2 className="text-lg font-bold text-gray-900">
                    OCR Extraction Results
                  </h2>
                </div>
                <p className="text-gray-500 text-sm mb-5">
                  Values automatically read from the PDF and mapped to your
                  template fields.
                </p>

                {extractionLoading ? (
                  <div className="flex items-center gap-3 text-gray-400 py-6">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-b-2 border-purple-600" />
                    Running OCR and mapping fields…
                  </div>
                ) : extractionResult?.extractedValues?.length > 0 ? (
                  <div className="border border-gray-100 rounded-xl overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                          <th className="px-5 py-3">Template Field</th>
                          <th className="px-5 py-3">Extracted Value</th>
                          <th className="px-5 py-3">Matched From (PDF text)</th>
                          <th className="px-5 py-3">Confidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {extractionResult.extractedValues.map((v, idx) => (
                          <tr
                            key={v.id ?? idx}
                            className={
                              v.matched ? "hover:bg-gray-50" : "bg-yellow-50"
                            }
                          >
                            <td className="px-5 py-3 font-semibold text-gray-800">
                              {v.fieldName}
                            </td>
                            <td className="px-5 py-3 text-gray-700">
                              {v.matched ? (
                                v.extractedValue
                              ) : (
                                <span className="text-yellow-700 italic text-xs">
                                  Not found in PDF
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-3 text-gray-400 text-xs">
                              {v.matchedLabel || "—"}
                            </td>
                            <td className="px-5 py-3">
                              {v.matched ? (
                                <span
                                  className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                                    v.matchConfidence >= 80
                                      ? "bg-green-50 text-green-700"
                                      : "bg-orange-50 text-orange-700"
                                  }`}
                                >
                                  {v.matchConfidence}%
                                </span>
                              ) : (
                                <span className="text-xs text-gray-400">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 rounded-lg text-gray-400 text-sm">
                    No fields could be extracted from this PDF. It may be a
                    scanned/image-only document with no readable text layer.
                  </div>
                )}
              </div>
            )}

            {/* Uploaded Files List (unchanged) */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Uploaded PDFs
              </h2>

              {loading ? (
                <div className="text-center py-12 text-gray-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-2" />
                  Loading files…
                </div>
              ) : uploadedFiles.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <File size={48} className="mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">No uploaded files yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr className="text-gray-600 text-xs font-bold uppercase">
                        <th className="px-6 py-3">File Name</th>
                        <th className="px-6 py-3">File Size</th>
                        <th className="px-6 py-3">Uploaded By</th>
                        <th className="px-6 py-3">Uploaded On</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {uploadedFiles.map((file) => (
                        <tr
                          key={file.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <File size={16} className="text-red-600" />
                              <span className="font-semibold text-gray-900">
                                {file.fileName}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {(file.fileSize / 1024).toFixed(2)} KB
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {file.uploadedBy}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(file.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-md">
                              Stored
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <a
                              href={file.redmineUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-block"
                              title="View file"
                            >
                              <Eye size={16} />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
