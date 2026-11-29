
const mongoose = require('mongoose');

const Semester = require('../models/semester');
const Course = require('../models/course');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Helper: Validate semester number
const validateSemesterNumber = (semesterNumber, totalSemesters) => {
  if (
    !Number.isInteger(semesterNumber) ||
    semesterNumber < 1 ||
    semesterNumber > totalSemesters
  ) {
    throw new AppError(
      `Semester number must be between 1 and ${totalSemesters}`,
      400
    );
  }
};

// Helper: Find and validate course
const getValidCourse = async (courseId) => {
  if (!mongoose.isValidObjectId(courseId)) {
    throw new AppError('Invalid course ID', 400);
  }

  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (!course.isActive) {
    throw new AppError('Cannot manage semesters for an inactive course', 400);
  }

  return course;
};

// Create a new semester
exports.createSemester = catchAsync(async (req, res) => {
  const { course: courseId, semesterNumber, name } = req.body;

  if (!courseId || semesterNumber === undefined) {
    throw new AppError('Course and semester number are required', 400);
  }

  const course = await getValidCourse(courseId);

  validateSemesterNumber(semesterNumber, course.totalSemesters);

  const newSemester = await Semester.create({
    course: course._id,
    semesterNumber,
    name,
  });

  res.status(201).json({
    status: 'success',
    data: {
      semester: newSemester,
    },
  });
});

// Get all semesters
exports.getAllSemesters = catchAsync(async (req, res) => {
  const filter = {};

  // Optional filter: ?course=COURSE_ID
  if (req.query.course !== undefined) {
    if (!mongoose.isValidObjectId(req.query.course)) {
      throw new AppError('Invalid course ID', 400);
    }

    filter.course = req.query.course;
  }

  // Optional filter: ?isActive=true or ?isActive=false
  if (req.query.isActive !== undefined) {
    if (!['true', 'false'].includes(req.query.isActive)) {
      throw new AppError('isActive must be true or false', 400);
    }

    filter.isActive = req.query.isActive === 'true';
  }

  const semesters = await Semester.find(filter)
    .populate('course', 'name courseCode')
    .sort({ course: 1, semesterNumber: 1 });

  res.status(200).json({
    status: 'success',
    results: semesters.length,
    data: {
      semesters,
    },
  });
});

// Get a single semester
exports.getSemester = catchAsync(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid semester ID', 400);
  }

  const semester = await Semester.findById(req.params.id)
    .populate('course', 'name courseCode');

  if (!semester) {
    throw new AppError('Semester not found', 404);
  }

  res.status(200).json({
    status: 'success',
    data: {
      semester,
    },
  });
});

// Update a semester
exports.updateSemester = catchAsync(async (req, res) => {
  const allowedFields = ['semesterNumber', 'name', 'isActive'];

  const updateData = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new AppError('Please provide at least one valid field to update', 400);
  }

  const semester = await Semester.findById(req.params.id);

  if (!semester) {
    throw new AppError('Semester not found', 404);
  }

  // Validate new semester number against its course
  if (updateData.semesterNumber !== undefined) {
    const course = await getValidCourse(semester.course);

    validateSemesterNumber(
      updateData.semesterNumber,
      course.totalSemesters
    );
  }

  const updatedSemester = await Semester.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  ).populate('course', 'name courseCode');

  res.status(200).json({
    status: 'success',
    data: {
      semester: updatedSemester,
    },
  });
});

// Deactivate a semester instead of permanently deleting it
exports.deleteSemester = catchAsync(async (req, res) => {
  const semester = await Semester.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!semester) {
    throw new AppError('Semester not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Semester deactivated successfully',
    data: {
      semester,
    },
  });
});
