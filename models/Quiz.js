// models/Quiz.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const quizSchema = new Schema(
  {
    title: { type: String, required: true },
    description: String,
    // mảng ID của Question 
    questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
  },
);

module.exports = mongoose.model('Quiz', quizSchema);
