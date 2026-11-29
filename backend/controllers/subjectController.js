
const mongoose = require('mongoose');

const Subject = require('../models/subject');
const Semester = require('../models/semester');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Helper: Validate MongoDB ObjectId
const validateObjectId = (id, message) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(message, 400);
  }
};

// Helper: Find and validate semester
const getValidSemester = async (semesterId) => {
  validateObjectId(semesterId, 'Invalid semester ID');

  const semester = await Semester.findById(semesterId);

  if (!semester) {
    throw new AppError('Semester not found', 404);
  }

  if (!semester.isActive) {
    throw new AppError(
      'Cannot manage subjects for an inactive semester',
      400
    );
  }

  return semester;
};

// Helper: Populate semester and course details
const populateSubject = (query) => {
  return query.populate({
    path: 'semester',
    select: 'semesterNumber name course',
    populate: {
      path: 'course',
      select: 'name courseCode',
    },
  });
};

// Create a new subject
exports.createSubject = catchAsync(async (req, res) => {
  const { semester: semesterId, name, subjectCode, description } = req.body;

  if (!semesterId || !name || !name.trim()) {
    throw new AppError('Semester and subject name are required', 400);
  }

  await getValidSemester(semesterId);

  const newSubject = await Subject.create({
    semester: semesterId,
    name,
    subjectCode,
    description,
  });

  await newSubject.populate({
    path: 'semester',
    select: 'semesterNumber name course',
    populate: {
      path: 'course',
      select: 'name courseCode',
    },
  });

  res.status(201).json({
    status: 'success',
    data: {
      subject: newSubject,
    },
  });
});

// Get all subjects
exports.getAllSubjects = catchAsync(async (req, res) => {
  const filter = {};

  // Optional filter: ?semester=SEMESTER_ID
  if (req.query.semester !== undefined) {
    validateObjectId(req.query.semester, 'Invalid semester ID');
    filter.semester = req.query.semester;
  }

  // Optional filter: ?isActive=true or ?isActive=false
  if (req.query.isActive !== undefined) {
    if (!['true', 'false'].includes(req.query.isActive)) {
      throw new AppError('isActive must be true or false', 400);
    }

    filter.isActive = req.query.isActive === 'true';
  }

  const subjects = await populateSubject(
    Subject.find(filter).sort({ name: 1 })
  );

  res.status(200).json({
    status: 'success',
    results: subjects.length,
    data: {
      subjects,
    },
  });
});

// Get a single subject
exports.getSubject = catchAsync(async (req, res) => {
  validateObjectId(req.params.id, 'Invalid subject ID');

  const subject = await populateSubject(
    Subject.findById(req.params.id)
  );

  if (!subject) {
    throw new AppError('Subject not found', 404);
  }

  res.status(200).json({
    status: 'success',
    data: {
      subject,
    },
  });
});

// Update a subject
exports.updateSubject = catchAsync(async (req, res) => {
  validateObjectId(req.params.id, 'Invalid subject ID');

  const allowedFields = [
    'name',
    'subjectCode',
    'description',
    'isActive',
  ];

  const updateData = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new AppError(
      'Please provide at least one valid field to update',
      400
    );
  }

  if (
    updateData.name !== undefined &&
    (typeof updateData.name !== 'string' || !updateData.name.trim())
  ) {
    throw new AppError('Subject name cannot be empty', 400);
  }

  const updatedSubject = await populateSubject(
    Subject.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
  );

  if (!updatedSubject) {
    throw new AppError('Subject not found', 404);
  }

  res.status(200).json({
    status: 'success',
    data: {
      subject: updatedSubject,
    },
  });
});

// Deactivate a subject instead of permanently deleting it
exports.deleteSubject = catchAsync(async (req, res) => {
  validateObjectId(req.params.id, 'Invalid subject ID');

  const deletedSubject = await Subject.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!deletedSubject) {
    throw new AppError('Subject not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Subject deactivated successfully',
    data: {
      subject: deletedSubject,
    },
  });
});
