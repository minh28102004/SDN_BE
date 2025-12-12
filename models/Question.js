// models/Question.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const questionSchema = new Schema({
  text: { type: String, required: true },          
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true }, 
  options: [{ type: String, required: true }],     
  keywords: [{ type: String }],                    
  correctAnswerIndex: { type: Number, required: true }, 
});

module.exports = mongoose.model("Question", questionSchema);
