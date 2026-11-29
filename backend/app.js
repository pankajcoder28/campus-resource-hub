const express = require('express');

const app = express();

// Middleware
app.use(express.json());

// Routes (add them when available)
// app.use('/api/v1/users', userRoutes);

module.exports = app;