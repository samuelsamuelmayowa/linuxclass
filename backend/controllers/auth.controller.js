// const { User } = require("../models"); // adjust path
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { SecurityLog } = require("../models/SecurityLog");
const loginAttempts = new Map();
const blockedIPs = new Set();

function trackFail(ip, email) {
  const now = Date.now();
  if (!loginAttempts.has(ip)) {
    loginAttempts.set(ip, { count: 1, time: now });
    return;
  }

  const data = loginAttempts.get(ip);

  // reset after 5 min
  if (now - data.time > 5 * 60 * 1000) {
    loginAttempts.set(ip, { count: 1, time: now });
    return;
  }

  data.count += 1;

  // 🚨 BRUTE FORCE DETECTED
  if (data.count >= 5) {
    // blockedIPs.set(ip, now + 60 * 60 * 1000); // block 1 hour
    SecurityLog.create({
      threat_type: "brute_force",
      severity: "high",
      ip_address: ip,
      endpoint: "/api/auth/login",
      method: "POST",
      action_taken: "rate_limited",
      attack_details: {
        email,
        attempts: data.count,
      },
    });
  }
}
// SIGNUP
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
    });
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });
    res.json({ message: "Signup successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Signup failed" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const ip = req.ip;
    const user = await User.findOne({ where: { email } });
    // ❌ USER NOT FOUND = COUNT AS FAILED ATTEMPT
    if (!user) {
      trackFail(ip, email);
      return res.status(400).json({ message: "User not found" });
    }
    const match = await bcrypt.compare(password, user.password);
    // ❌ WRONG PASSWORD = COUNT AS FAILED ATTEMPT
    if (!match) {
      trackFail(ip, email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // ✅ SUCCESS LOGIN = reset attempts
    loginAttempts.delete(ip);
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    return res.json({ message: "Login successful" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};

// //   try {
// //     const { email, password } = req.body;

// //     if (!email || !password) {
// //       return res.status(400).json({ message: "Missing fields" });
// //     }

// //     const password_hash = await hashPassword(password);

// //     await db.execute(
// //       "INSERT INTO users (email, password_hash) VALUES (?, ?)",
// //       [email, password_hash]
// //     );

// //     return res.json({ message: "User created" });
// //   } catch (err) {
// //     console.error(err);
// //     return res.status(500).json({ message: "Signup failed" });
// //   }
// // };

// // exports.login = async (req, res) => {
// //   try {
// //     const { email, password } = req.body;

// //     const [rows] = await db.execute(
// //       // "SELECT * FROM users WHERE email = ? LIMIT 1",
// //      `SELECT * FROM users WHERE email='${email}' AND password='${password}'`
// //     //   [email]
// //     );

// //     const user = rows[0];

// //     if (!user) {
// //       return res.status(401).json({ message: "Invalid credentials" });
// //     }

// //     // const valid = await comparePassword(password, user.password_hash);

// //     // if (!valid) {
// //     //   return res.status(401).json({ message: "Invalid credentials" });
// //     // }

// //     return res.json({
// //       message: "Login successful",
// //       user: {
// //         id: user,
// //         email: user,
// //       },
// //     });
// //   } catch (err) {
// //     console.error(err);
// //     return res.status(500).json({ message: "Login failed" });
// //   }
// // };