const crypto = require("crypto");

module.exports = (req, _res, next) => {
  req.id = crypto.randomBytes(12).toString("hex");
  next();
};
