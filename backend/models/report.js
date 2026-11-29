
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    // --------------------------------------------------
    // 1. Reference to the Resource document
    // --------------------------------------------------

    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: [true, 'Resource reference is required'],
    },

    // Identifies the exact material inside the Resource array

    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Material reference is required'],
    },

    // Identifies which array contains the material

    category: {
      type: String,
      required: [true, 'Material category is required'],
      enum: {
        values: [
          'SYLLABUS',
          'RESOURCE',
          'QUESTION_PAPER',
          'YOUTUBE',
        ],
        message: 'Invalid material category',
      },
    },

    // Preserve the material title for report history

    materialTitle: {
      type: String,
      trim: true,
      default: '',
    },

    // --------------------------------------------------
    // 2. Report Information
    // --------------------------------------------------

    reportType: {
      type: String,
      required: [true, 'Report type is required'],
      enum: {
        values: [
          'BROKEN_LINK',
          'INCORRECT_CONTENT',
          'DUPLICATE',
          'POOR_QUALITY',
          'WRONG_SUBJECT',
          'OTHER',
        ],
        message: 'Invalid report type',
      },
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    // --------------------------------------------------
    // 3. Reporter Information
    // --------------------------------------------------

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // --------------------------------------------------
    // 4. Admin Review
    // --------------------------------------------------

    status: {
      type: String,
      enum: [
        'PENDING',
        'UNDER_REVIEW',
        'RESOLVED',
        'DISMISSED',
      ],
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
// 5. Indexes
// --------------------------------------------------

// Retrieve reports for a particular material

reportSchema.index({
  resource: 1,
  materialId: 1,
  status: 1,
});

// Retrieve reports by their current status

reportSchema.index({
  status: 1,
  createdAt: -1,
});

// Retrieve reports submitted by a particular user

reportSchema.index({
  reportedBy: 1,
  createdAt: -1,
});

// --------------------------------------------------
// 6. Export Model
// --------------------------------------------------

const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
