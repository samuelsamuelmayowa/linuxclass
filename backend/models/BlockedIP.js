// models/BlockedIP.js
const { sequelize } = require("../db");
const { DataTypes } = require("sequelize");

const BlockedIP = sequelize.define("BlockedIP", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  ip_address: { type: DataTypes.STRING(45), allowNull: false },
  reason: { type: DataTypes.STRING },
  blocked_until: { type: DataTypes.DATE }
}, {
  tableName: "blocked_ips",
  timestamps: true
});

module.exports = { BlockedIP };