// Demo mock interviews (no backend).
import { mockResponse } from './api';
import { demo } from './demoData';
import { authService } from './authService';

export const mockInterviewService = {
  list: () => {
    const id = authService.getStoredUser()?.id;
    return mockResponse({ interviews: demo.interviews.filter((i) => i.selectedStudents.some((s) => s.student === id)) });
  },
};
