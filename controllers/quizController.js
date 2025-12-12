// controllers/quizController.js
const Quiz = require("../models/Quiz");
const Question = require("../models/Question");

// GET /quizzes  (dùng populate để show luôn câu hỏi + author)
exports.getAllQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find()
      .populate({
        path: "questions",
        populate: { path: "author", select: "username admin" },
      });

    res.json(quizzes);
  } catch (err) {
    next(err);
  }
};

// POST /quizzes
// Chỉ Admin (verifyUser + verifyAdmin trong routes) được phép tạo
exports.createQuiz = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const quiz = await Quiz.create({ title, description });
    res.status(201).json({ message: "Quiz created successfully", quiz });
  } catch (err) {
    next(err);
  }
};

// GET /quizzes/:quizId
exports.getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId)
      .populate({
        path: "questions",
        populate: { path: "author", select: "username admin" },
      });

    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    res.json(quiz);
  } catch (err) {
    next(err);
  }
};

// PUT /quizzes/:quizId
exports.updateQuiz = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.quizId,
      { title, description },
      { new: true }
    );

    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    res.status(200).json({ message: "Quiz updated successfully", quiz });
  } catch (err) {
    next(err);
  }
};

// DELETE /quizzes/:quizId
exports.deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    // Xoá luôn các question thuộc quiz (optional)
    await Question.deleteMany({ _id: { $in: quiz.questions } });

    res.json({ message: "Quiz deleted successfully" });
  } catch (err) {
    next(err);
  }
};

/**
 * 3. GET /quizzes/:quizId/populate
 * Trả về quiz với các câu hỏi chứa từ "capital"
 */
exports.getQuizWithCapitalQuestions = async (req, res, next) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(quizId).populate({
      path: "questions",
      match: {
        $or: [{ text: /capital/i }, { keywords: /capital/i }],
      },
      populate: { path: "author", select: "username admin" },
    });

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    if (!quiz.questions || quiz.questions.length === 0) {
      return res
        .status(404)
        .json({ message: "No questions match 'capital' found" });
    }

    res.json(quiz);
  } catch (err) {
    next(err);
  }
};

/**
 * 4. POST /quizzes/:quizId/question
 * Tạo 1 câu hỏi mới và gắn vào quizId
 * -> author = req.user._id (Admin hoặc user nào cũng được, tuỳ routes)
 */
exports.addSingleQuestionToQuiz = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const { text, options, keywords, correctAnswerIndex } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    const question = await Question.create({
      text,
      options,
      keywords,
      correctAnswerIndex,
      author: req.user._id, // <-- set author ở đây
    });

    quiz.questions.push(question._id);
    await quiz.save();

    res
      .status(201)
      .json({ message: "Questions added successfully", question });
  } catch (err) {
    next(err);
  }
};

/**
 * 5. POST /quizzes/:quizId/questions
 * Body là ARRAY các question để tạo nhiều câu hỏi 1 lúc
 */
exports.addManyQuestionsToQuiz = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const questionsData = req.body; // [ {text, options, ...}, { ... } ]

    if (!Array.isArray(questionsData)) {
      return res
        .status(400)
        .json({ message: "Body must be an array of questions" });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    // Gắn author cho từng question
    const dataWithAuthor = questionsData.map((q) => ({
      ...q,
      author: req.user._id,
    }));

    const questions = await Question.insertMany(dataWithAuthor);

    quiz.questions.push(...questions.map((q) => q._id));
    await quiz.save();

    res
      .status(201)
      .json({ message: "Questions added successfully", questions });
  } catch (err) {
    next(err);
  }
};
