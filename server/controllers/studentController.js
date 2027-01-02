
import User from "../models/User.js";
import Enrollment from "../models/Enrollment.js";
import Attendance from "../models/Attendance.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Recording from "../models/Recording.js";
import MockInterview from "../models/MockInterview.js";
import Notification from "../models/Notification.js";
import TaskProgress from "../models/TaskProgress.js";

import {
    asyncHandler,
    AppError,
    sendSuccess,
    validateId
} from "../utils/controllerUtils.js";


// Helper: Get student's active enrollments
const getStudentEnrollments = async (studentId) => {
    return await Enrollment.find({
        student: studentId,
        status: "active"
    });
};


// 1. Student Dashboard
export const getStudentDashboard = asyncHandler(async (req, res) => {

    const studentId = req.user.id;

    const enrollments = await getStudentEnrollments(studentId);

    const batchIds = enrollments.map(item => item.batch);

    const [
        attendanceCount,
        presentCount,
        assignmentCount,
        submissionCount,
        recordingCount,
        notificationCount
    ] = await Promise.all([

        Attendance.countDocuments({
            student: studentId
        }),

        Attendance.countDocuments({
            student: studentId,
            status: "present"
        }),

        Assignment.countDocuments({
            batch: { $in: batchIds },
            isPublished: true
        }),

        Submission.countDocuments({
            student: studentId
        }),

        Recording.countDocuments({
            batch: { $in: batchIds },
            isPublished: true
        }),

        Notification.countDocuments({
            recipient: studentId,
            isRead: false
        })

    ]);

    const attendancePercentage = attendanceCount > 0
        ? Number(((presentCount / attendanceCount) * 100).toFixed(2))
        : 0;

    const dashboard = {
        totalCourses: new Set(
            enrollments.map(item => String(item.course))
        ).size,

        totalBatches: batchIds.length,

        totalAssignments: assignmentCount,

        submittedAssignments: submissionCount,

        totalRecordings: recordingCount,

        totalAttendance: attendanceCount,

        presentAttendance: presentCount,

        attendancePercentage,

        unreadNotifications: notificationCount
    };

    return sendSuccess(
        res,
        "Student dashboard fetched successfully",
        { dashboard }
    );
});


// 2. Get My Profile
export const getMyProfile = asyncHandler(async (req, res) => {

    const student = await User.findOne({
        _id: req.user.id,
        role: "student"
    })
        .select("-passwordHash")
        .populate("branchIds");

    if (!student) {
        throw AppError("Student profile not found", 404);
    }

    const enrollments = await Enrollment.find({
        student: req.user.id
    })
        .populate("branch")
        .populate("course")
        .populate("batch");

    return sendSuccess(
        res,
        "Student profile fetched successfully",
        {
            student,
            enrollments
        }
    );
});


// 3. Update My Profile
export const updateMyProfile = asyncHandler(async (req, res) => {

    const { name, phone } = req.body;

    const student = await User.findOne({
        _id: req.user.id,
        role: "student"
    });

    if (!student) {
        throw AppError("Student not found", 404);
    }

    if (name !== undefined) {
        if (!name.trim()) {
            throw AppError("Name cannot be empty", 400);
        }

        student.name = name.trim();
    }

    if (phone !== undefined) {
        student.phone = phone;
    }

    await student.save();

    const updatedStudent = await User.findById(student._id)
        .select("-passwordHash")
        .populate("branchIds");

    return sendSuccess(
        res,
        "Profile updated successfully",
        { student: updatedStudent }
    );
});


// 4. Get My Attendance
export const getMyAttendance = asyncHandler(async (req, res) => {

    const attendance = await Attendance.find({
        student: req.user.id
    })
        .populate("branch")
        .populate("course")
        .populate("batch")
        .sort({ attendanceDate: -1 });

    const total = attendance.length;

    const present = attendance.filter(
        item => item.status === "present"
    ).length;

    const absent = attendance.filter(
        item => item.status === "absent"
    ).length;

    const late = attendance.filter(
        item => item.status === "late"
    ).length;

    const percentage = total > 0
        ? Number(((present / total) * 100).toFixed(2))
        : 0;

    return sendSuccess(
        res,
        "Attendance fetched successfully",
        {
            summary: {
                total,
                present,
                absent,
                late,
                percentage
            },
            attendance
        }
    );
});


// 5. Get My Assignments
export const getMyAssignments = asyncHandler(async (req, res) => {

    const enrollments = await getStudentEnrollments(req.user.id);

    const batchIds = enrollments.map(item => item.batch);

    const assignments = await Assignment.find({
        batch: { $in: batchIds },
        isPublished: true
    })
        .populate("course")
        .populate("batch")
        .populate("lecturer", "name email")
        .sort({ dueDate: 1 });

    const assignmentIds = assignments.map(item => item._id);

    const submissions = await Submission.find({
        student: req.user.id,
        assignment: { $in: assignmentIds }
    });

    const submissionMap = new Map(
        submissions.map(item => [
            String(item.assignment),
            item
        ])
    );

    const result = assignments.map(assignment => {

        const submission = submissionMap.get(
            String(assignment._id)
        );

        return {
            assignment,
            submission: submission || null,
            submissionStatus: submission
                ? submission.status
                : "not_submitted",

            isOverdue: !submission &&
                new Date(assignment.dueDate) < new Date()
        };
    });

    return sendSuccess(
        res,
        "Assignments fetched successfully",
        {
            totalAssignments: result.length,
            assignments: result
        }
    );
});


// 6. Get My Recordings
export const getMyRecordings = asyncHandler(async (req, res) => {

    const enrollments = await getStudentEnrollments(req.user.id);

    const batchIds = enrollments.map(item => item.batch);

    const recordings = await Recording.find({
        batch: { $in: batchIds },
        isPublished: true
    })
        .populate("course")
        .populate("batch")
        .populate("lecturer", "name email")
        .sort({ uploadedAt: -1 });

    return sendSuccess(
        res,
        "Recordings fetched successfully",
        {
            totalRecordings: recordings.length,
            recordings
        }
    );
});


// 7. Get My Mock Interviews
export const getMyMockInterviews = asyncHandler(async (req, res) => {

    const interviews = await MockInterview.find({
        "selectedStudents.student": req.user.id
    })
        .populate("lecturer", "name email")
        .populate("course")
        .populate("batch")
        .sort({ scheduledAt: -1 });

    const result = interviews.map(interview => {

        const myInterview = interview.selectedStudents.find(
            item => String(item.student) === String(req.user.id)
        );

        return {
            _id: interview._id,
            title: interview.title,
            topic: interview.topic,
            lecturer: interview.lecturer,
            course: interview.course,
            batch: interview.batch,
            scheduledAt: interview.scheduledAt,
            duration: interview.duration,
            meetLink: interview.meetLink,
            interviewStatus: interview.status,
            studentStatus: myInterview?.status,
            marks: myInterview?.marks,
            feedback: myInterview?.feedback
        };
    });

    return sendSuccess(
        res,
        "Mock interviews fetched successfully",
        {
            totalInterviews: result.length,
            interviews: result
        }
    );
});


// 8. Get My Activity
export const getMyActivity = asyncHandler(async (req, res) => {

    const studentId = req.user.id;

    const [
        notifications,
        attendance,
        submissions,
        taskProgress
    ] = await Promise.all([

        Notification.find({
            recipient: studentId
        })
            .sort({ createdAt: -1 })
            .limit(10),

        Attendance.find({
            student: studentId
        })
            .sort({ createdAt: -1 })
            .limit(10),

        Submission.find({
            student: studentId
        })
            .populate("assignment", "title dueDate")
            .sort({ createdAt: -1 })
            .limit(10),

        TaskProgress.find({
            student: studentId
        })
            .populate("task", "title dueDate")
            .sort({ createdAt: -1 })
            .limit(10)

    ]);

    const activity = [
        ...notifications.map(item => ({
            type: "notification",
            date: item.createdAt,
            details: item
        })),

        ...attendance.map(item => ({
            type: "attendance",
            date: item.createdAt,
            details: item
        })),

        ...submissions.map(item => ({
            type: "assignment",
            date: item.createdAt,
            details: item
        })),

        ...taskProgress.map(item => ({
            type: "task",
            date: item.createdAt,
            details: item
        }))
    ];

    activity.sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    return sendSuccess(
        res,
        "Student activity fetched successfully",
        {
            totalActivities: activity.length,
            activity: activity.slice(0, 30)
        }
    );
});
