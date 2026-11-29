
const mongoose = require('mongoose');

const semesterSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
    },

    semesterNumber: {
      type: Number,
      required: [true, 'Semester number is required'],
      min: [1, 'Semester number must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Semester number must be an integer',
      },
    },

    name: {
      type: String,
      trim: true,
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

// Prevent duplicate semester numbers within the same course
semesterSchema.index(
  { course: 1, semesterNumber: 1 },
  { unique: true }
);

const Semester = mongoose.model('Semester', semesterSchema);

module.exports = Semester;
