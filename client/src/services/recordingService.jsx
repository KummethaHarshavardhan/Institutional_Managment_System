// Demo recordings (no backend).
import { mockResponse } from './api';
import { demo } from './demoData';

// The demo student belongs to the first batch and sees only published work.
const forStudent = (items) => items.filter((i) => i.isPublished && i.batch._id === demo.batches[0]._id);

export const recordingService = {
  list: () => mockResponse({ recordings: forStudent(demo.recordings) }),
};
