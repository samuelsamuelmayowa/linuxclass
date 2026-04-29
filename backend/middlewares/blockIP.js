// middleware/security/blockIP.js

const { Op } = require("sequelize");
const { BlockedIP } = require("../models/BlockedIP");

const blockIPMiddleware = async (req, res, next) => {
  try {
    const ip = req.ip;

    const blocked = await BlockedIP.findOne({
      where: {
        ip_address: ip,
        blocked_until: { [Op.gt]: new Date() }
      }
    });

    if (blocked) {
      return res.status(403).json({
        success: false,
        message: "Your IP is temporarily blocked"
      });
    }

    next();
  } catch (err) {
    console.error("BlockIP error", err);
    next();
  }
};

module.exports = blockIPMiddleware;