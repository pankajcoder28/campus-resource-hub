const mongoose = require('mongoose');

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

const fileMaterialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    fileKey: {
      type: String,
      required: true,
    },

    originalName: {
      type: String,
      required: true,
    },

    contentType: {
      type: String,
      required: true,
    },

    size: {
      type: Number,
      required: true,
    },

    attribution: {
      type: attributionSchema,
      default: () => ({}),
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const questionPaperSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    academicYear: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    fileKey: {
      type: String,
      required: true,
    },

    originalName: {
      type: String,
      required: true,
    },

    contentType: {
      type: String,
      required: true,
    },

    size: {
      type: Number,
      required: true,
    },

    attribution: {
      type: attributionSchema,
      default: () => ({}),
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const youtubeVideoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    youtubeUrl: {
      type: String,
      required: true,
      trim: true,
    },

    attribution: {
      type: attributionSchema,
      default: () => ({}),
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const resourceSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },

    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: true,
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },

    syllabus: [fileMaterialSchema],

    resources: [fileMaterialSchema],

    questionPapers: [questionPaperSchema],

    youtubeVideos: [youtubeVideoSchema],
  },
  {
    timestamps: true,
  }
);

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

module.exports = mongoose.model('Resource', resourceSchema);