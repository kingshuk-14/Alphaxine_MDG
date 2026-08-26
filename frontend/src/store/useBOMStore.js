import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const initialFormData = {
  description: '',
  type: 'BOM Change Request',
  dueDate: '',
  priority: '',
  reason: '',
  partId: '',
  partName: '',
  usageId: '',
  usageName: '',
  materialId: '',
  materialName: '',
  changeExplanation: '',
  components: [],
  templateId: '',
  dynamicItems: [],
  customColumns: ['Component Number', 'Description', 'Quantity', 'Unit of Measure']
}

export const useBOMStore = create(
  persist(
    (set, get) => ({
  // ── Wizard State ──
  wizardStep: 1,

  // ── Form Data (unchanged shape) ──
  formData: { ...initialFormData },

  // ── Session / OCR Tracking ──
  sessionId: null,
  documentId: null,
  ocrReviewData: null,   // { fields: { fieldName: { extractedValue, currentValue, confidence, ... } }, ... }
  ocrConfirmed: false,

  // ── Draft State ──
  isDraft: false,
  setDraft: (status) => set({ isDraft: status }),

  // ── Submission Result ──
  submittedData: null,

  // ── Wizard Navigation ──
  setWizardStep: (step) => set({ wizardStep: step }),
  nextStep: () => set((state) => ({ wizardStep: Math.min(state.wizardStep + 1, 5) })),
  prevStep: () => set((state) => ({ wizardStep: Math.max(state.wizardStep - 1, 1) })),

  // ── Form Data Actions ──
  setFormData: (field, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [field]: value
      }
    })),

  addDynamicItem: (itemData) =>
    set((state) => ({
      formData: {
        ...state.formData,
        dynamicItems: [...(state.formData.dynamicItems || []), { _id: Date.now(), ...itemData }]
      }
    })),

  removeDynamicItem: (itemId) =>
    set((state) => ({
      formData: {
        ...state.formData,
        dynamicItems: (state.formData.dynamicItems || []).filter(item => item._id !== itemId)
      }
    })),

  updateDynamicItemField: (itemId, field, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        dynamicItems: (state.formData.dynamicItems || []).map(item =>
          item._id === itemId ? { ...item, [field]: value } : item
        )
      }
    })),

  removeDynamicItemField: (itemId, field) =>
    set((state) => ({
      formData: {
        ...state.formData,
        dynamicItems: (state.formData.dynamicItems || []).map(item => {
          if (item._id === itemId) {
            const newItem = { ...item }
            delete newItem[field]
            return newItem
          }
          return item
        })
      }
    })),

  setCustomColumns: (columns) =>
    set((state) => ({
      formData: {
        ...state.formData,
        customColumns: columns
      }
    })),

  setFormObject: (data) =>
    set(() => ({
      formData: data
    })),

  // ── Component CRUD ──
  addComponent: (component) =>
    set((state) => ({
      formData: {
        ...state.formData,
        components: [...state.formData.components, { ...component, id: Date.now() }]
      }
    })),

  removeComponent: (componentId) =>
    set((state) => ({
      formData: {
        ...state.formData,
        components: state.formData.components.filter(c => c.id !== componentId)
      }
    })),

  updateComponent: (componentId, updatedData) =>
    set((state) => ({
      formData: {
        ...state.formData,
        components: state.formData.components.map(c =>
          c.id === componentId ? { ...c, ...updatedData } : c
        )
      }
    })),

  // ── OCR / Session Actions ──
  setSessionMeta: (sessionId, documentId) =>
    set({ sessionId, documentId }),

  setOcrReviewData: (data) =>
    set({ ocrReviewData: data, ocrConfirmed: false }),

  confirmOcrData: (correctedFields) => {
    // Safely map corrected OCR fields into formData without crashing
    const updates = {}
    if (correctedFields.description) updates.description = correctedFields.description
    if (correctedFields.priority) updates.priority = correctedFields.priority
    if (correctedFields.reason) updates.reason = correctedFields.reason
    if (correctedFields.materialId) updates.materialId = correctedFields.materialId
    if (correctedFields.materialName) updates.materialName = correctedFields.materialName
    if (correctedFields.baseQuantity) updates.baseQuantity = correctedFields.baseQuantity
    if (correctedFields.unitOfMeasure) updates.unitOfMeasure = correctedFields.unitOfMeasure
    if (correctedFields.changeExplanation) updates.changeExplanation = correctedFields.changeExplanation

    set((state) => ({
      formData: { ...state.formData, ...updates },
      ocrConfirmed: true
    }))
  },

  // ── Submission ──
  setSubmittedData: (data) =>
    set(() => ({
      submittedData: data
    })),

  // ── Reset ──
  resetForm: () =>
    set(() => ({
      wizardStep: 1,
      formData: { ...initialFormData },
      submittedData: null,
      sessionId: null,
      documentId: null,
      ocrReviewData: null,
      ocrConfirmed: false,
      isDraft: false
    }))
    }),
    {
      name: 'bom-storage', // unique name for localStorage
    }
  )
)
