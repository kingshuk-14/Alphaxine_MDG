import { create } from 'zustand'

export const useBOMStore = create((set) => ({
  formData: {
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
    components: []
  },

  submittedData: null,

  setFormData: (field, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [field]: value
      }
    })),

  setFormObject: (data) =>
    set(() => ({
      formData: data
    })),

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

  setSubmittedData: (data) =>
    set(() => ({
      submittedData: data
    })),

  resetForm: () =>
    set(() => ({
      formData: {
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
        components: []
      },
      submittedData: null
    }))
}))
