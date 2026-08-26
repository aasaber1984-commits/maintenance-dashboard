require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ اتصال قاعدة البيانات نجح'))
.catch(err => console.log('❌ خطأ في الاتصال:', err));

// Routes
app.use('/api/auth', require('./server/routes/auth'));
app.use('/api/requests', require('./server/routes/requests'));
app.use('/api/users', require('./server/routes/users'));
app.use('/api/reports', require('./server/routes/reports'));
app.use('/api/notifications', require('./server/routes/notifications'));

// Main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views/index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'حدث خطأ في الخادم'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 الخادم يعمل على http://localhost:${PORT}`);
});
