
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const adminRoutes = require('./routes/adminRoutes');
const courseRoutes = require('./routes/courseRoutes');
const semesterRoutes = require('./routes/semesterRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const submissionRoutes = require('./routes/submissionRoutes');

const AppError = require('./utils/appError');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

// 1. CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);


// 2. Request parsing middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 3. API routes
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/semesters', semesterRoutes);
app.use('/api/v1/subjects', subjectRoutes);
app.use('/api/v1/resources', resourceRoutes);
app.use('/api/v1/submissions', submissionRoutes);

// 4. Handle undefined routes
app.use((req, res, next) => {
  next(
    new AppError(
      `Cannot find ${req.method} ${req.originalUrl}`,
      404
    )
  );
});

// 5. Global error handling
app.use(errorMiddleware);

module.exports = app;
