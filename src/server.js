require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'prototype-builder-secret',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const chatRoutes = require('./routes/chat');
const prototypeRoutes = require('./routes/prototype');
const clickupRoutes = require('./routes/clickup');

app.use('/api/chat', chatRoutes);
app.use('/api/prototype', prototypeRoutes);
app.use('/api/clickup', clickupRoutes);

// Main route
app.get('/', (req, res) => {
  // Initialize session data if not exists
  if (!req.session.conversationId) {
    req.session.conversationId = 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  res.render('index', { 
    conversationId: req.session.conversationId 
  });
});

// Project view route
app.get('/project/:conversationId', (req, res) => {
  res.render('project', { 
    conversationId: req.params.conversationId 
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    error: err.message || 'Something went wrong!' 
  });
});

// Start server
app.listen(PORT, () => {
  console.log('=================================');
  console.log('🚀 AI Prototype Builder Server');
  console.log('=================================');
  console.log(`Server running on: http://localhost:${PORT}`);
  console.log(`AI Chat Service: ${process.env.AI_CHAT_SERVICE || 'openai'}`);
  console.log(`AI Prototype Service: ${process.env.AI_PROTOTYPE_SERVICE || 'openai'}`);
  console.log('=================================\n');
});

module.exports = app;
