// middleware/security/rateLimit.js
const { BlockedIP } = require("../models/BlockedIP");
const { SecurityLog } = require("../models/SecurityLog");
const { Op } = require("sequelize");

const rateLimit = async (req, res, next) => {
  const ip = req.ip;

  const count = await SecurityLog.count({
    where: {
      ip_address: ip,
      createdAt: {
        [Op.gt]: new Date(Date.now() - 5 * 60 * 1000)
      }
    }
  });

  if (count > 50) {
    await BlockedIP.create({
      ip_address: ip,
      reason: "Too many requests",
      blocked_until: new Date(Date.now() + 10 * 60 * 1000)
    });

    return res.status(429).json({
      message: "Too many requests"
    });
  }

  next();
};

module.exports = rateLimit;