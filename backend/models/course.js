
const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
    },

    courseCode: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    durationYears: {
      type: Number,
      required: [true, 'Course duration is required'],
      min: [1, 'Course duration must be at least 1 year'],
    },

    totalSemesters: {
      type: Number,
      required: [true, 'Total semesters are required'],
      min: [1, 'Course must have at least one semester'],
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

// Create Course model
const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
