// middleware/security/detectAttack.js

const { BlockedIP } = require("../models/BlockedIP");
const { SecurityLog } = require("../models/SecurityLog");

const blockIP = async (ip, reason) => {
  await BlockedIP.create({
    ip_address: ip,
    reason,
    blocked_until: new Date(Date.now() + 15 * 60 * 1000) // 15 mins
  });
};

const detectAttack = async (req, res, next) => {
  try {
    const ip = req.ip;
    const payload = JSON.stringify(req.body || {});

    // 🔥 SQL Injection detection
    if (payload.includes("' OR 1=1") || payload.toLowerCase().includes("union select")) {

      await SecurityLog.create({
        threat_type: "sql_injection",
        severity: "high",
        ip_address: ip,
        endpoint: req.originalUrl,
        method: req.method,
        request_body: req.body
      });

      await blockIP(ip, "SQL Injection");

      return res.status(403).json({
        success: false,
        message: "Malicious activity detected"
      });
    }

    // 🔥 Basic XSS detection
    if (payload.includes("<script>")) {

      await SecurityLog.create({
        threat_type: "xss_attack",
        severity: "high",
        ip_address: ip,
        endpoint: req.originalUrl,
        method: req.method
      });

      await blockIP(ip, "XSS Attack");

      return res.status(403).json({
        success: false,
        message: "Malicious activity detected"
      });
    }

    next();
  } catch (err) {
    console.error("DetectAttack error", err);
    next();
  }
};

module.exports = detectAttack;