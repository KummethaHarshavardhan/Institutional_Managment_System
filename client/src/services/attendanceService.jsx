// Demo attendance (no backend). Try the tokens DEMO-QR-1, DEMO-QR-2 and DEMO-QR-3.
import { mockResponse, mockError, createId } from './api';
import { demo } from './demoData';
import { todayInIndia } from '../utils/formatters';

export const attendanceService = {
  scanQr: (token) => {
    const match = /^DEMO-QR-([1-5])$/.exec(token.trim());
    if (!match) return mockError('QR code is invalid or has expired.');
    const student = demo.students[Number(match[1]) - 1];
    const today = todayInIndia();
    if (demo.attendance.some((r) => r.student._id === student._id && r.attendanceDate === today)) {
      return mockError(`Attendance is already marked today for ${student.name}.`);
    }
    const attendance = {
      _id: createId(), student, batch: demo.batches[0], attendanceDate: today, status: 'present',
      scannedBy: { name: 'Demo Register Admin' }, scannedAt: new Date().toISOString(),
    };
    demo.attendance = [attendance, ...demo.attendance];
    return mockResponse({ attendance });
  },

  listRecords: ({ date, batch } = {}) =>
    mockResponse({
      attendance: demo.attendance.filter((r) => (!date || r.attendanceDate === date) && (!batch || r.batch._id === batch)),
    }),
};
