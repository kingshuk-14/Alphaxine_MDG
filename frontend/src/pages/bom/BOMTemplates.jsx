import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Save,
  ChevronDown,
  ChevronUp,
  FileText,
  Search,
} from "lucide-react";
import { bomTemplateAPI } from "../../utils/bomTemplateAPI";

// ─── Field type options (matches SRS field types) ───────────────────────────
const FIELD_TYPES = ["TEXT", "NUMBER", "DATE", "BOOLEAN", "DROPDOWN"];

// ─── Small reusable badge ────────────────────────────────────────────────────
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

// ─── Create / Edit Template Modal ────────────────────────────────────────────
const TemplateModal = ({ isOpen, onClose, onSaved, editTemplate }) => {
  const isEdit = !!editTemplate;

  const [templateName, setTemplateName] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Populate form when editing
  useEffect(() => {
    if (isEdit && editTemplate) {
      setTemplateName(editTemplate.templateName);
      setDescription(editTemplate.description || "");
      setFields(
        (editTemplate.fields || []).map((f) => ({
          ...f,
          _localId: f.id ?? Date.now() + Math.random(),
        })),
      );
    } else {
      setTemplateName("");
      setDescription("");
      setFields([]);
    }
    setError("");
  }, [isOpen, editTemplate]);

  if (!isOpen) return null;

  const addField = () => {
    setFields((prev) => [
      ...prev,
      {
        _localId: Date.now() + Math.random(),
        fieldName: "",
        fieldType: "TEXT",
        required: false,
        sortOrder: prev.length + 1,
      },
    ]);
  };

  const removeField = (localId) => {
    setFields((prev) => prev.filter((f) => f._localId !== localId));
  };

  const updateField = (localId, key, value) => {
    setFields((prev) =>
      prev.map((f) => (f._localId === localId ? { ...f, [key]: value } : f)),
    );
  };

  const moveField = (localId, direction) => {
    setFields((prev) => {
      const idx = prev.findIndex((f) => f._localId === localId);
      if (idx < 0) return prev;
      const next = [...prev];
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return next.map((f, i) => ({ ...f, sortOrder: i + 1 }));
    });
  };

  const validate = () => {
    if (!templateName.trim()) return "Template name is required.";
    if (fields.length === 0) return "Add at least one field.";
    for (const f of fields) {
      if (!f.fieldName.trim()) return "All fields must have a name.";
    }
    const names = fields.map((f) => f.fieldName.trim().toLowerCase());
    if (new Set(names).size !== names.length)
      return "Field names must be unique.";
    return "";
  };

  const handleSave = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = {
        templateName: templateName.trim(),
        description: description.trim(),
        fields: fields.map((f, i) => ({
          ...(f.id ? { id: f.id } : {}),
          fieldName: f.fieldName.trim(),
          fieldType: f.fieldType,
          required: f.required,
          sortOrder: i + 1,
        })),
      };
      if (isEdit) {
        await bomTemplateAPI.updateTemplate(editTemplate.id, payload);
      } else {
        await bomTemplateAPI.createTemplate(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save template.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {isEdit ? "Edit BOM Template" : "Create BOM Template"}
            </h3>
            <p className="text-sm text-gray-500">
              Define the fields users will fill when uploading a BOM
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Template name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Template Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g. Engine BOM, Packaging BOM"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional — describe what this template is used for"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all"
            />
          </div>

          {/* Fields */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-gray-700">
                Fields <span className="text-red-500">*</span>
                <span className="ml-2 text-xs font-normal text-gray-400">
                  ({fields.length} defined)
                </span>
              </label>
              <button
                onClick={addField}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors active:scale-95"
              >
                <Plus size={14} /> Add Field
              </button>
            </div>

            {fields.length === 0 && (
              <div className="border-2 border-dashed border-gray-200 rounded-lg py-8 text-center text-gray-400 text-sm">
                No fields yet. Click <strong>Add Field</strong> to start.
              </div>
            )}

            <div className="space-y-2">
              {fields.map((field, idx) => (
                <div
                  key={field._localId}
                  className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-100"
                >
                  {/* Reorder */}
                  <div className="flex flex-col gap-0.5">
                    <button
                      onClick={() => moveField(field._localId, "up")}
                      disabled={idx === 0}
                      className="p-0.5 text-gray-300 hover:text-gray-600 disabled:opacity-20 transition-colors"
                    >
                      <ChevronUp size={14} />
                    </button>
                    <button
                      onClick={() => moveField(field._localId, "down")}
                      disabled={idx === fields.length - 1}
                      className="p-0.5 text-gray-300 hover:text-gray-600 disabled:opacity-20 transition-colors"
                    >
                      <ChevronDown size={14} />
                    </button>
                  </div>

                  {/* Sort order pill */}
                  <span className="w-6 h-6 bg-gray-200 text-gray-600 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>

                  {/* Field name */}
                  <input
                    type="text"
                    value={field.fieldName}
                    onChange={(e) =>
                      updateField(field._localId, "fieldName", e.target.value)
                    }
                    placeholder="Field name"
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 outline-none bg-white"
                  />

                  {/* Field type */}
                  <select
                    value={field.fieldType}
                    onChange={(e) =>
                      updateField(field._localId, "fieldType", e.target.value)
                    }
                    className="border border-gray-200 rounded-lg px-2 py-2 text-sm focus:ring-2 focus:ring-blue-100 outline-none bg-white"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>

                  {/* Required toggle */}
                  <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) =>
                        updateField(
                          field._localId,
                          "required",
                          e.target.checked,
                        )
                      }
                      className="rounded"
                    />
                    Req
                  </label>

                  {/* Delete */}
                  <button
                    onClick={() => removeField(field._localId)}
                    className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors active:scale-95 disabled:opacity-60"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving ? "Saving…" : isEdit ? "Update Template" : "Save Template"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Delete Confirm Modal ────────────────────────────────────────────────────
const DeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  templateName,
  deleting,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-2">
          Delete Template
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete <strong>"{templateName}"</strong>?
          This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex items-center gap-2 px-5 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 active:scale-95 disabled:opacity-60"
          >
            {deleting && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function BOMTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTemplate, setEditTemplate] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const loadTemplates = async () => {
    setLoading(true);
    setFetchError("");
    try {
      const res = await bomTemplateAPI.getAllTemplates();
      if (res.success) setTemplates(res.data);
      else setFetchError("Failed to load templates.");
    } catch (err) {
      setFetchError(err.message || "Failed to load templates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const openCreate = () => {
    setEditTemplate(null);
    setModalOpen(true);
  };

  const openEdit = (tpl) => {
    setEditTemplate(tpl);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await bomTemplateAPI.deleteTemplate(deleteTarget.id);
      setDeleteTarget(null);
      loadTemplates();
    } catch (err) {
      alert(err.message || "Failed to delete template.");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = templates.filter(
    (t) =>
      t.templateName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
            BOM Templates
          </h1>
          <p className="text-gray-500 font-medium">
            Define reusable field templates used when uploading BOMs
          </p>
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search templates…"
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none w-60 shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-sm active:scale-95"
          >
            <Plus size={18} /> New Template
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Templates", value: templates.length, colour: "blue" },
          {
            label: "Total Fields",
            value: templates.reduce((s, t) => s + (t.fields?.length || 0), 0),
            colour: "purple",
          },
          {
            label: "Avg Fields / Template",
            value: templates.length
              ? (
                  templates.reduce((s, t) => s + (t.fields?.length || 0), 0) /
                  templates.length
                ).toFixed(1)
              : 0,
            colour: "green",
          },
          {
            label: "Required Fields",
            value: templates.reduce(
              (s, t) => s + (t.fields?.filter((f) => f.required).length || 0),
              0,
            ),
            colour: "orange",
          },
        ].map((card) => (
          <div
            key={card.label}
            className={`bg-white rounded-xl p-4 border border-gray-100 shadow-sm`}
          >
            <p className="text-xs text-gray-500 font-medium mb-1">
              {card.label}
            </p>
            <p className={`text-2xl font-extrabold text-${card.colour}-600`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Error */}
      {fetchError && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {fetchError}
        </div>
      )}

      {/* Template list */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4" />
            <p className="font-bold">Loading templates…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <FileText size={40} className="mb-3 text-gray-300" />
            <p className="font-bold text-gray-500 mb-1">No templates found</p>
            <p className="text-sm">
              Create your first BOM template to get started
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map((tpl) => (
              <div key={tpl.id}>
                {/* Template row */}
                <div className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText size={18} className="text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">
                        {tpl.templateName}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {tpl.description || "No description"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 ml-4">
                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-md hidden md:block">
                      {tpl.fields?.length || 0} fields
                    </span>
                    <span className="text-xs text-gray-400 hidden lg:block">
                      {tpl.createdAt
                        ? new Date(tpl.createdAt).toLocaleDateString()
                        : "—"}
                    </span>

                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          setExpandedId(expandedId === tpl.id ? null : tpl.id)
                        }
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View fields"
                      >
                        {expandedId === tpl.id ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => openEdit(tpl)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit template"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(tpl)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete template"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded fields */}
                {expandedId === tpl.id && (
                  <div className="px-6 pb-4 bg-gray-50 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider pt-4 mb-3">
                      Field Definitions
                    </p>
                    {tpl.fields && tpl.fields.length > 0 ? (
                      <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-white border-b border-gray-100">
                            <tr className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                              <th className="px-5 py-3">#</th>
                              <th className="px-5 py-3">Field Name</th>
                              <th className="px-5 py-3">Type</th>
                              <th className="px-5 py-3">Required</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {[...tpl.fields]
                              .sort((a, b) => a.sortOrder - b.sortOrder)
                              .map((field, idx) => (
                                <tr
                                  key={field.id ?? idx}
                                  className="hover:bg-white transition-colors"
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
                    ) : (
                      <p className="text-sm text-gray-400 italic">
                        No fields defined yet.
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <TemplateModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadTemplates}
        editTemplate={editTemplate}
      />
      <DeleteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        templateName={deleteTarget?.templateName}
        deleting={deleting}
      />
    </div>
  );
}
