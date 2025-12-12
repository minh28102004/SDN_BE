// controllers/questionController.js
const Question = require("../models/Question");

// GET /questions
// Có thể populate author để xem ai là người tạo
exports.getAllQuestions = async (req, res, next) => {
  try {
    const questions = await Question.find()
      .populate("author", "username admin"); // chỉ lấy username + admin
    res.json(questions);
  } catch (err) {
    next(err);
  }
};

// POST /questions
// Chỉ user đã đăng nhập (verifyUser) mới gọi được,
// author = req.user._id
exports.createQuestion = async (req, res, next) => {
  try {
    const { text, options, keywords, correctAnswerIndex } = req.body;

    const question = await Question.create({
      text,
      options,
      keywords,
      correctAnswerIndex,
      author: req.user._id,
    });

    res
      .status(201)
      .json({ message: "Question created successfully", question });
  } catch (err) {
    next(err);
  }
};

// GET /questions/:questionId
exports.getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.questionId)
      .populate("author", "username admin");

    if (!question)
      return res.status(404).json({ message: "Question not found" });

    res.json(question);
  } catch (err) {
    next(err);
  }
};

// PUT /questions/:questionId
// Quyền author đã được kiểm tra ở middleware verifyAuthor
exports.updateQuestion = async (req, res, next) => {
  try {
    const { text, options, keywords, correctAnswerIndex } = req.body;

    const question = await Question.findByIdAndUpdate(
      req.params.questionId,
      { text, options, keywords, correctAnswerIndex },
      { new: true }
    );

    if (!question)
      return res.status(404).json({ message: "Question not found" });

    res
      .status(200)
      .json({ message: "Question updated successfully", question });
  } catch (err) {
    next(err);
  }
};

// DELETE /questions/:questionId
// Quyền author đã được kiểm tra ở middleware verifyAuthor
exports.deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.questionId);

    if (!question)
      return res.status(404).json({ message: "Question not found" });

    res.json({ message: "Question deleted successfully" });
  } catch (err) {
    next(err);
  }
};
