
const Course = require('../models/course');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Create a new course
exports.createCourse = catchAsync(async (req, res) => {
  const newCourse = await Course.create(req.body);

  res.status(201).json({
    status: 'success',
    data: {
      course: newCourse,
    },
  });
});

// Get all courses
exports.getAllCourses = catchAsync(async (req, res) => {
  const filter = {};

  // Optional filter: ?isActive=true or ?isActive=false
  if (req.query.isActive !== undefined) {
    if (!['true', 'false'].includes(req.query.isActive)) {
      throw new AppError('isActive must be true or false', 400);
    }

    filter.isActive = req.query.isActive === 'true';
  }

  const courses = await Course.find(filter).sort({ name: 1 });

  res.status(200).json({
    status: 'success',
    results: courses.length,
    data: {
      courses,
    },
  });
});

// Get a single course
exports.getCourse = catchAsync(async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  res.status(200).json({
    status: 'success',
    data: {
      course,
    },
  });
});

// Update a course
exports.updateCourse = catchAsync(async (req, res) => {
  const allowedFields = [
    'name',
    'courseCode',
    'description',
    'durationYears',
    'totalSemesters',
    'isActive',
  ];

  const updateData = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new AppError('Please provide at least one valid field to update', 400);
  }

  const updatedCourse = await Course.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedCourse) {
    throw new AppError('Course not found', 404);
  }

  res.status(200).json({
    status: 'success',
    data: {
      course: updatedCourse,
    },
  });
});

// Deactivate a course instead of permanently deleting it
exports.deleteCourse = catchAsync(async (req, res) => {
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Course deactivated successfully',
    data: {
      course,
    },
  });
});
