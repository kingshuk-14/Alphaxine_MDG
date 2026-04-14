import { create } from 'zustand';

const useMaterialStore = create((set) => ({
  formData: {
    materialNumber: '',
    materialName: '',
    materialTypeId: '',
    materialGroupId: '',
    unitOfMeasureId: '',
    description: '',
    reasonForChange: '',
  },
  submittedData: null,

  setFormData: (field, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        [field]: value,
      },
    })),

  setFormObject: (newFormData) =>
    set(() => ({
      formData: newFormData,
    })),

  setSubmittedData: (data) =>
    set(() => ({
      submittedData: data,
    })),

  resetForm: () =>
    set(() => ({
      formData: {
        materialNumber: '',
        materialName: '',
        materialTypeId: '',
        materialGroupId: '',
        unitOfMeasureId: '',
        description: '',
        reasonForChange: '',
      },
      submittedData: null,
    })),
}));

export default useMaterialStore;
