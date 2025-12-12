// routes/quizRoutes.js
const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authenticate = require('../service/authenticate');

router.route('/')
  .get(quizController.getAllQuizzes)
  .post(
    authenticate.verifyUser,
    authenticate.verifyAdmin,
    quizController.createQuiz
  );

router.route('/:quizId')
  .get(quizController.getQuizById)
  .put(
    authenticate.verifyUser,
    authenticate.verifyAdmin,
    quizController.updateQuiz
  )
  .delete(
    authenticate.verifyUser,
    authenticate.verifyAdmin,
    quizController.deleteQuiz
  );


module.exports = router;
