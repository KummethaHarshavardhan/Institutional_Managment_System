import Task from "../models/Task.js";
import TaskProgress from "../models/TaskProgress.js";
import Batch from "../models/Batch.js";

// Get logged-in user ID
const getUserId = (req) => req.user?._id || req.user?.id;

// Check whether an ID exists in an array
const includesId = (array, id) => {
  return array?.some((item) => item.toString() === id.toString());
};

// 1. CREATE TASK - Lecturer
export const createTask = async (req, res) => {
  try {
    const { title, description, course, batch, assignedStudents, dueDate } =
      req.body;

    const lecturerId = getUserId(req);

    if (!title || !batch) {
      return res.status(400).json({
        success: false,
        message: "Title and batch are required",
      });
    }

    // Check whether the batch exists
    const batchData = await Batch.findById(batch);

    if (!batchData) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }

    // Check whether this lecturer is assigned to the batch
    if (
      !includesId(batchData.lecturers, lecturerId)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not assigned to this batch",
      });
    }

    const students = assignedStudents || [];

    // Create task
    const task = await Task.create({
      title,
      description,
      lecturer: lecturerId,
      course: course || undefined,
      batch,
      assignedStudents: students,
      dueDate: dueDate || undefined,
      status: "pending",
    });

    // Create individual progress records for assigned students
    if (students.length > 0) {
      const progressRecords = students.map((studentId) => ({
        task: task._id,
        student: studentId,
        status: "pending",
      }));

      await TaskProgress.insertMany(progressRecords);
    }

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create task",
      error: error.message,
    });
  }
};

// 2. GET TASKS - Admin, Lecturer, Student
export const getTasks = async (req, res) => {
  try {
    const userId = getUserId(req);
    const role = req.user?.role;

    let filter = {};

    if (role === "lecturer") {
      filter.lecturer = userId;
    } else if (role === "student") {
      filter.assignedStudents = userId;
    } else if (role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const tasks = await Task.find(filter)
      .populate("lecturer", "name email")
      .populate("course", "name")
      .populate("batch", "name")
      .populate("assignedStudents", "name email")
      .sort({ createdAt: -1 });

    // Include the logged-in student's progress
    if (role === "student") {
      const tasksWithProgress = await Promise.all(
        tasks.map(async (task) => {
          const progress = await TaskProgress.findOne({
            task: task._id,
            student: userId,
          });

          return {
            ...task.toObject(),
            progress,
          };
        })
      );

      return res.status(200).json({
        success: true,
        count: tasksWithProgress.length,
        tasks: tasksWithProgress,
      });
    }

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
      error: error.message,
    });
  }
};

// 3. UPDATE TASK PROGRESS - Student submits work
export const updateTaskProgress = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { submissionText } = req.body;
    const studentId = getUserId(req);

    if (!submissionText) {
      return res.status(400).json({
        success: false,
        message: "Submission text is required",
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Only assigned students can submit
    if (!includesId(task.assignedStudents, studentId)) {
      return res.status(403).json({
        success: false,
        message: "You are not assigned to this task",
      });
    }

    // Check deadline
    if (task.dueDate && new Date() > new Date(task.dueDate)) {
      return res.status(400).json({
        success: false,
        message: "Task submission deadline has passed",
      });
    }

    const progress = await TaskProgress.findOneAndUpdate(
      {
        task: taskId,
        student: studentId,
      },
      {
        $set: {
          submissionText,
          submittedAt: new Date(),
          status: "submitted",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Task submitted successfully",
      progress,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to submit task",
      error: error.message,
    });
  }
};

// 4. GET TASK PROGRESS - Lecturer views submissions
export const getTaskProgress = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = getUserId(req);
    const role = req.user?.role;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Only task owner or admin can view all submissions
    if (
      role !== "admin" &&
      task.lecturer.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot view these submissions",
      });
    }

    const progress = await TaskProgress.find({
      task: taskId,
    })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      count: progress.length,
      progress,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch task progress",
      error: error.message,
    });
  }
};

// 5. REVIEW TASK PROGRESS - Lecturer/Admin
export const reviewTaskProgress = async (req, res) => {
  try {
    const { progressId } = req.params;
    const { feedback, marks, status } = req.body;

    const userId = getUserId(req);
    const role = req.user?.role;

    const progress = await TaskProgress.findById(progressId);

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    const task = await Task.findById(progress.task);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Only task owner or admin can review
    if (
      role !== "admin" &&
      task.lecturer.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot review this submission",
      });
    }

    const allowedStatuses = ["submitted", "completed", "overdue"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid progress status",
      });
    }

    if (feedback !== undefined) {
      progress.feedback = feedback;
    }

    if (marks !== undefined) {
      progress.marks = marks;
    }

    if (status) {
      progress.status = status;
    }

    await progress.save();

    return res.status(200).json({
      success: true,
      message: "Submission reviewed successfully",
      progress,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to review submission",
      error: error.message,
    });
  }
};

// 6. DELETE TASK - Lecturer/Admin
export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const userId = getUserId(req);
    const role = req.user?.role;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Only task owner or admin can delete
    if (
      role !== "admin" &&
      task.lecturer.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this task",
      });
    }

    // Delete task and its progress records
    await TaskProgress.deleteMany({ task: taskId });
    await Task.findByIdAndDelete(taskId);

    return res.status(200).json({
      success: true,
      message: "Task and its progress records deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete task",
      error: error.message,
    });
  }
};


// 7. GET TASK BY ID - Lecturer
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getUserId(req);

    const task = await Task.findOne({
      _id: id,
      lecturer: userId,
    })
      .populate("lecturer", "name email")
      .populate("course", "name")
      .populate("batch", "name")
      .populate("assignedStudents", "name email");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch task",
      error: error.message,
    });
  }
};

// 8. UPDATE TASK - Lecturer
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getUserId(req);

    const task = await Task.findOne({
      _id: id,
      lecturer: userId,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const {
      title,
      description,
      course,
      batch,
      assignedStudents,
      dueDate,
    } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (course !== undefined) task.course = course;
    if (batch !== undefined) task.batch = batch;
    if (assignedStudents !== undefined) {
      task.assignedStudents = assignedStudents;
    }
    if (dueDate !== undefined) task.dueDate = dueDate;

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update task",
      error: error.message,
    });
  }
};

export const getAllTasks = getTasks;
export const getMyTasks = getTasks;