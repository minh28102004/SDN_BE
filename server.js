require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');              

const quizRoutes = require('./routes/quizRoutes');
const questionRoutes = require('./routes/questionRoutes');
const userRoutes = require('./routes/userRoutes');
const authenticate = require('./service/authenticate');

const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// ====== Middleware ======
app.use(express.json());
app.use(cors());

// ====== MongoDB ======
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('Mongo error:', err));

// ====== Routes ======
app.use('/quizzes', quizRoutes);
app.use('/questions', questionRoutes);
app.use('/users', userRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Quiz API HTTPS is running' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || 'Server error', error: err.toString() });
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
