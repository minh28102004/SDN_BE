// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const authenticate = require("../service/authenticate");
const userController = require("../controllers/userController");

// SIGNUP
router.post("/signup", userController.signup);

// LOGIN
router.post("/login", userController.login);

// GET ALL USERS (admin only)
router.get(
  "/",
  authenticate.verifyUser,
  authenticate.verifyAdmin,
  userController.getAllUsers
);

module.exports = router;
