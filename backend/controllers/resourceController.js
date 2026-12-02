const mongoose = require('mongoose');

const Course = require('../models/course');
const Semester = require('../models/semester');
const Subject = require('../models/subject');
const Resource = require('../models/resource');

const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

const {
  uploadFileToB2,
  deleteFileFromB2,
  getFileDownloadUrl,
} = require('../utils/fileUpload');

const FILE_CATEGORIES = [
  'syllabus',
  'resources',
  'questionPapers',
];

// Validate academic hierarchy.
const validateAcademicSelection = async (
  courseId,
  semesterId,
  subjectId
) => {
  if (
    !mongoose.isValidObjectId(courseId) ||
    !mongoose.isValidObjectId(semesterId) ||
    !mongoose.isValidObjectId(subjectId)
  ) {
    throw new AppError('Invalid course, semester or subject ID.', 400);
  }

  const [course, semester, subject] = await Promise.all([
    Course.findById(courseId),
    Semester.findById(semesterId),
    Subject.findById(subjectId),
  ]);

  if (!course || !course.isActive) {
    throw new AppError('Course not found or inactive.', 404);
  }

  if (!semester || !semester.isActive) {
    throw new AppError('Semester not found or inactive.', 404);
  }

  if (!subject || !subject.isActive) {
    throw new AppError('Subject not found or inactive.', 404);
  }

  if (semester.course.toString() !== course._id.toString()) {
    throw new AppError(
      'The selected semester does not belong to this course.',
      400
    );
  }

  if (subject.semester.toString() !== semester._id.toString()) {
    throw new AppError(
      'The selected subject does not belong to this semester.',
      400
    );
  }
};

// Upload a resource file.
exports.uploadResource = catchAsync(async (req, res, next) => {
  const {
    course,
    semester,
    subject,
    category,
    title,
    description,
    academicYear,
    attributionType,
    attributionName,
    attributionRole,
    attributionCourse,
  } = req.body;

  if (!req.file) {
    return next(new AppError('Please select a file to upload.', 400));
  }

  if (!course || !semester || !subject) {
    return next(
      new AppError('Course, semester and subject are required.', 400)
    );
  }

  if (!FILE_CATEGORIES.includes(category)) {
    return next(
      new AppError('Invalid resource category.', 400)
    );
  }

  if (typeof title !== 'string' || !title.trim()) {
    return next(new AppError('Resource title is required.', 400));
  }

  if (
    category === 'questionPapers' &&
    (typeof academicYear !== 'string' || !academicYear.trim())
  ) {
    return next(
      new AppError('Academic year is required for question papers.', 400)
    );
  }

  const validAttributionTypes = ['CRH_TEAM', 'INDIVIDUAL', 'NONE'];

  const finalAttributionType =
    attributionType || 'NONE';

  if (!validAttributionTypes.includes(finalAttributionType)) {
    return next(new AppError('Invalid attribution type.', 400));
  }

  await validateAcademicSelection(course, semester, subject);

  // First upload the actual file to B2.
  const uploadedFile = await uploadFileToB2(req.file);

  try {
    // Find the subject's resource document or create it.
    let resourceDocument = await Resource.findOne({
      course,
      semester,
      subject,
    });

    if (!resourceDocument) {
      resourceDocument = await Resource.create({
        course,
        semester,
        subject,
      });
    }

    const attribution = {
      type: finalAttributionType,
      name: attributionName || '',
      role: attributionRole || '',
      course: attributionCourse || '',
    };

    const resourceEntry = {
      title: title.trim(),
      description: description || '',
      ...uploadedFile,
      attribution,
      uploadedAt: new Date(),
    };

    if (category === 'questionPapers') {
      resourceEntry.academicYear = academicYear.trim();
    }

    resourceDocument[category].push(resourceEntry);

    await resourceDocument.save();

    const savedEntry =
      resourceDocument[category][
        resourceDocument[category].length - 1
      ];

    res.status(201).json({
      status: 'success',
      message: 'Resource uploaded and saved successfully.',
      data: {
        resourceId: resourceDocument._id,
        category,
        resource: savedEntry,
      },
    });
  } catch (error) {
    // If MongoDB saving fails, remove the uploaded B2 object.
    try {
      await deleteFileFromB2(uploadedFile.fileKey);
    } catch (deleteError) {
      console.error(
        'Failed to remove orphaned B2 file:',
        deleteError.message
      );
    }

    throw error;
  }
});

// Get all resources for a selected course, semester and subject.
exports.getResourcesForSubject = catchAsync(async (req, res, next) => {
  const { courseId, semesterId, subjectId } = req.params;

  await validateAcademicSelection(
    courseId,
    semesterId,
    subjectId
  );

  const resourceDocument = await Resource.findOne({
    course: courseId,
    semester: semesterId,
    subject: subjectId,
  }).select('-__v');

  res.status(200).json({
    status: 'success',
    results: resourceDocument ? 1 : 0,
    data: {
      resources: resourceDocument,
    },
  });
});

// Generate a temporary download URL for a resource file.
exports.getResourceDownloadUrl = catchAsync(async (req, res, next) => {
  const { resourceId, category, fileId } = req.params;

  if (!mongoose.isValidObjectId(resourceId) ||
      !mongoose.isValidObjectId(fileId)) {
    return next(new AppError('Invalid resource or file ID.', 400));
  }

  if (!FILE_CATEGORIES.includes(category)) {
    return next(new AppError('Invalid resource category.', 400));
  }

  const resourceDocument = await Resource.findById(resourceId);

  if (!resourceDocument) {
    return next(new AppError('Resource not found.', 404));
  }

  const fileEntry = resourceDocument[category].id(fileId);

  if (!fileEntry) {
    return next(new AppError('File not found.', 404));
  }

  const downloadUrl = await getFileDownloadUrl(
    fileEntry.fileKey,
    fileEntry.originalName
  );

  res.status(200).json({
    status: 'success',
    data: {
      downloadUrl,
      expiresIn: 300,
    },
  });
});