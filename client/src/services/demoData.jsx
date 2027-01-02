// Demo records. Changes you make stay until the page is refreshed.
const branch = (n) => `b0000000000000000000000${n}`;
const COURSE_WEB = { _id: 'c00000000000000000000001', courseName: 'Full Stack Web Development' };
const COURSE_DATA = { _id: 'c00000000000000000000002', courseName: 'Data Analytics' };
const BATCH_A = { _id: 'ba0000000000000000000001', batchName: 'FSWD Morning A' };
const BATCH_B = { _id: 'ba0000000000000000000002', batchName: 'Data Analytics B' };

const STUDENTS = [1, 2, 3, 4, 5].map((n) => ({
  _id: `5000000000000000000000${String(n).padStart(2, '0')}`,
  name: ['Anita Rao', 'Vikram Shah', 'Meera Iyer', 'Rahul Das', 'Sana Khan'][n - 1],
  email: ['anita', 'vikram', 'meera', 'rahul', 'sana'][n - 1] + '@growtech.demo',
}));

// A date a few days before (-) or after (+) today.
const daysFromNow = (days) => new Date(Date.now() + days * 86400000).toISOString();
const dayInIndia = (days) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(Date.now() + days * 86400000));

const LECTURER = { _id: '20000000000000000000000a', name: 'Demo Lecturer' };
const OTHER_LECTURER = { _id: '20000000000000000000000b', name: 'Priya Nair' };

export const demo = {
  courses: [COURSE_WEB, COURSE_DATA],
  batches: [BATCH_A, BATCH_B],

  assignments: [
    { _id: 'a00000000000000000000001', title: 'React components practice', description: 'Build three reusable components.', course: COURSE_WEB, batch: BATCH_A, lecturer: LECTURER, weekNumber: 3, totalMarks: 30, dueDate: daysFromNow(5), isPublished: true, questions: [{ question: 'What is a prop?', marks: 10 }] },
    { _id: 'a00000000000000000000002', title: 'JavaScript closures', description: 'Short written answers.', course: COURSE_WEB, batch: BATCH_A, lecturer: LECTURER, weekNumber: 2, totalMarks: 20, dueDate: daysFromNow(2), isPublished: true, questions: [{ question: 'Explain closures', marks: 20 }] },
    { _id: 'a00000000000000000000003', title: 'Sales data report', description: 'Summarise the given sheet.', course: COURSE_DATA, batch: BATCH_B, lecturer: OTHER_LECTURER, weekNumber: 4, totalMarks: 50, dueDate: daysFromNow(9), isPublished: true, questions: [] },
  ],

  recordings: [
    { _id: 'e00000000000000000000001', title: 'React hooks class', description: 'useState and useEffect', course: COURSE_WEB, batch: BATCH_A, lecturer: LECTURER, videoUrl: 'https://example.com/react-hooks', duration: 55, uploadedAt: daysFromNow(-2), isPublished: true },
    { _id: 'e00000000000000000000002', title: 'Excel pivot tables', description: '', course: COURSE_DATA, batch: BATCH_B, lecturer: OTHER_LECTURER, videoUrl: 'https://example.com/pivot', duration: 40, uploadedAt: daysFromNow(-6), isPublished: true },
  ],

  interviews: [
    { _id: 'f00000000000000000000001', title: 'Frontend mock interview', topic: 'React basics', batch: BATCH_A, lecturer: LECTURER, scheduledAt: daysFromNow(3), duration: 30, meetLink: 'https://meet.google.com/demo-link', status: 'scheduled', selectedStudents: [{ student: STUDENTS[0]._id, status: 'scheduled' }, { student: STUDENTS[1]._id, status: 'scheduled' }] },
    { _id: 'f00000000000000000000002', title: 'HR round practice', topic: 'Communication', batch: BATCH_A, lecturer: LECTURER, scheduledAt: daysFromNow(-4), duration: 20, meetLink: '', status: 'completed', selectedStudents: [{ student: STUDENTS[0]._id, status: 'completed' }] },
  ],

  attendance: [
    ...[3, 4].map((i) => ({ _id: `d0000000000000000000000${i}`, student: STUDENTS[i], batch: BATCH_A, attendanceDate: dayInIndia(0), status: i === 3 ? 'present' : 'late', scannedBy: { name: 'Demo Register Admin' }, scannedAt: daysFromNow(0) })),
    ...[0, 1, 2].map((i) => ({ _id: `d1000000000000000000000${i}`, student: STUDENTS[i], batch: i === 2 ? BATCH_B : BATCH_A, attendanceDate: dayInIndia(-1), status: i === 1 ? 'absent' : 'present', scannedBy: { name: 'Demo Register Admin' }, scannedAt: daysFromNow(-1) })),
  ],

  notifications: [
    { _id: '900000000000000000000001', title: 'New assignment', message: 'React components practice was added.', isRead: false, createdAt: daysFromNow(0) },
    { _id: '900000000000000000000002', title: 'Interview scheduled', message: 'Frontend mock interview is in 3 days.', isRead: false, createdAt: daysFromNow(-1) },
    { _id: '900000000000000000000003', title: 'Attendance saved', message: 'Attendance for FSWD Morning A was recorded.', isRead: true, createdAt: daysFromNow(-2) },
  ],

  students: STUDENTS,

  feedbackForms: [
    { _id: '700000000000000000000001', title: 'Course feedback', description: 'Tell us about this month.', isAnonymous: true, endDate: daysFromNow(7), questions: [
      { _id: '710000000000000000000001', question: 'How would you rate the course content?', questionType: 'rating', options: [] },
      { _id: '710000000000000000000002', question: 'How was the pace?', questionType: 'multiple_choice', options: ['Too slow', 'Just right', 'Too fast'] },
      { _id: '710000000000000000000003', question: 'Any suggestions?', questionType: 'text', options: [] },
    ] },
  ],
};
