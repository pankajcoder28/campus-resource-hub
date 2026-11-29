
const mongoose = require('mongoose');

// --------------------------------------------------
// 1. Attribution Schema
// --------------------------------------------------

const attributionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['CRH_TEAM', 'INDIVIDUAL', 'NONE'],
      default: 'NONE',
    },

    name: {
      type: String,
      trim: true,
      default: '',
    },

    role: {
      type: String,
      trim: true,
      default: '',
    },

    course: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false }
);

// --------------------------------------------------
// 2. File Material Schema
// Used for syllabus and study resources
// --------------------------------------------------

const fileMaterialSchema = new mongoose.Schema(
  {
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

    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
      trim: true,
    },

    fileKey: {
      type: String,
      trim: true,
      default: '',
    },

    attribution: {
      type: attributionSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

// --------------------------------------------------
// 3. Question Paper Schema
// --------------------------------------------------

const questionPaperSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Question paper title is required'],
      trim: true,
    },

    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    fileUrl: {
      type: String,
      required: [true, 'Question paper file URL is required'],
      trim: true,
    },

    fileKey: {
      type: String,
      trim: true,
      default: '',
    },

    attribution: {
      type: attributionSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

// --------------------------------------------------
// 4. YouTube Video Schema
// --------------------------------------------------

const youtubeVideoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Video title is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    youtubeUrl: {
      type: String,
      required: [true, 'YouTube URL is required'],
      trim: true,
    },

    attribution: {
      type: attributionSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

// --------------------------------------------------
// 5. Main Resource Schema
// --------------------------------------------------

const resourceSchema = new mongoose.Schema(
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

    // Resource categories

    syllabus: {
      type: [fileMaterialSchema],
      default: [],
    },

    resources: {
      type: [fileMaterialSchema],
      default: [],
    },

    questionPapers: {
      type: [questionPaperSchema],
      default: [],
    },

    youtubeVideos: {
      type: [youtubeVideoSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// --------------------------------------------------
// 6. Prevent duplicate Resource documents
// for the same Course, Semester and Subject
// --------------------------------------------------

resourceSchema.index(
  {
    course: 1,
    semester: 1,
    subject: 1,
  },
  {
    unique: true,
  }
);

// --------------------------------------------------
// 7. Export Model
// --------------------------------------------------

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = Resource;
