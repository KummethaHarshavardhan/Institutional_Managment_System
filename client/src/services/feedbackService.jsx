// Demo feedback forms (no backend).
import { mockResponse, createId } from './api';
import { demo } from './demoData';

export const feedbackService = {
  create: (payload) => mockResponse({ form: { ...payload, _id: createId() } }),
  listForStudent: () => mockResponse({ forms: demo.feedbackForms }),
  submit: (formId) => {
    demo.feedbackForms = demo.feedbackForms.filter((f) => f._id !== formId);
    return mockResponse({});
  },
};
