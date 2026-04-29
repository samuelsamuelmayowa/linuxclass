const express = require("express");
const router = express.Router();

const { signup, login } = require("../controllers/auth.controller");
const { authenticate } = require("../middlewares/auth");

router.post("/signup", signup);

router.post("/login", login);

router.get("/profile", authenticate, (req, res) => {
  res.json({
    user: req.user,
  });
});


router.get("/profile/account", authenticate, (req, res) => {
  res.json({
    user: req.user,
  });
});

module.exports = router;