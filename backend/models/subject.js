
const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Semester',
      required: [true, 'Semester reference is required'],
    },

    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
    },

    subjectCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate subject names within the same semester
subjectSchema.index(
  { semester: 1, name: 1 },
  { unique: true }
);

const Subject = mongoose.model('Subject', subjectSchema);

module.exports = Subject;
