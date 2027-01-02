// Backend: routes/feedbackRoutes.js (controllers/feedbackController.js)
import { api, unwrap } from './api';

export const feedbackService = {
  // POST /api/feedback (register_admin, admin)
  // body: { title, description, targetBatches[], questions[{question, questionType, options[]}], isAnonymous, startDate, endDate }
  create: (payload) => api.post('/feedback', payload).then(unwrap),

  // GET /api/feedback -> { forms }   (the backend currently returns forms for students only)
  listForStudent: () => api.get('/feedback').then(unwrap),

  // POST /api/feedback/:id/submit  body: { feedbackFormId, answers: [{ questionId, answer }] }
  submit: (formId, answers) =>
    api.post(`/feedback/${formId}/submit`, { feedbackFormId: formId, answers }).then(unwrap),
};
