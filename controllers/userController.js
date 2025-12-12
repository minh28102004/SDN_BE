// controllers/userController.js
const User = require("../models/User");
const authenticate = require("../service/authenticate");

// SIGNUP
exports.signup = async (req, res) => {
  try {
    const { username, password, admin } = req.body;

    const exists = await User.findOne({ username });
    if (exists)
      return res.status(400).json({ message: "Username already exists" });

    const user = await User.create({
      username,
      password,
      admin: admin === true,
    });

    res.status(201).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user || user.password !== password)
      return res.status(401).json({ message: "Invalid username or password" });

    const token = authenticate.getToken({
      _id: user._id,
      username: user.username,
      admin: user.admin,
    });

    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET ALL USERS (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
