
const mongoose = require('mongoose');

// --------------------------------------------------
// 1. Contributor Information Schema
// --------------------------------------------------

const contributorSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['STUDENT', 'TEACHER', 'ALUMNI', 'OTHER'],
      default: 'STUDENT',
    },

    name: {
      type: String,
      trim: true,
      default: '',
    },

    course: {
      type: String,
      trim: true,
      default: '',
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },

    // Permission to display contributor details publicly
    displayCredit: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

// --------------------------------------------------
// 2. Main Submission Schema
// --------------------------------------------------

const submissionSchema = new mongoose.Schema(
  {
    // Academic hierarchy

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
    },

    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: [true, 'Semester reference is required'],
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },

    // Submission category

    category: {
      type: String,
      required: [true, 'Submission category is required'],
      enum: {
        values: [
          'SYLLABUS',
          'RESOURCE',
          'QUESTION_PAPER',
          'YOUTUBE',
        ],
        message: 'Invalid submission category',
      },
    },

    // Material information

    title: {
      type: String,
      required: [true, 'Material title is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    // Uploaded file information

    fileUrl: {
      type: String,
      trim: true,
    },

    fileKey: {
      type: String,
      trim: true,
    },

    // YouTube information

    youtubeUrl: {
      type: String,
      trim: true,
    },

    // Question paper information

    academicYear: {
      type: String,
      trim: true,
    },

    // Optional contributor information

    contributor: {
      type: contributorSchema,
      default: () => ({}),
    },

    // Submission ownership

    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Admin review information

    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    adminRemark: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// --------------------------------------------------
// 3. Indexes
// --------------------------------------------------

// Helps retrieve submissions by subject, category and status.

submissionSchema.index({
  subject: 1,
  category: 1,
  status: 1,
});

// Helps retrieve submissions made by a particular user.

submissionSchema.index({
  submittedBy: 1,
  createdAt: -1,
});

// --------------------------------------------------
// 4. Export Model
// --------------------------------------------------

const Submission = mongoose.model(
  'Submission',
  submissionSchema
);

module.exports = Submission;
