

const jwt = require("jsonwebtoken");

exports.authenticate = (req, res, next) => {
    //  console.log("COOKIES:", req.cookies); // 👈 ADD THIS
  const token = req.cookies.token;

  console.log("TOKEN:", req.cookies.token);
console.log("SECRET:", process.env.JWT_SECRET);

  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};