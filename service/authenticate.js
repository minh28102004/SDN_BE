const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Question = require("../models/Question");

// Tạo token
exports.getToken = (user) => {
  return jwt.sign(user, process.env.SECRET_KEY, { expiresIn: "1h" });
};

// Middleware verifyUser bằng JWT
exports.verifyUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader)
    return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });

    req.user = decoded; // chứa { _id, username, admin }
    next();
  });
};

// Check Admin
exports.verifyAdmin = (req, res, next) => {
  if (req.user && req.user.admin === true) return next();

  return res
    .status(403)
    .json({ message: "You are not authorized to perform this operation!" });
};

// Check Author
exports.verifyAuthor = async (req, res, next) => {
  const question = await Question.findById(req.params.questionId);

  if (!question)
    return res.status(404).json({ message: "Question not found" });

  if (question.author.toString() === req.user._id)
    return next();

  return res.status(403).json({
    message: "You are not the author of this question",
  });
};
