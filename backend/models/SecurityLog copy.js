const { sequelize } = require("../db");
const { DataTypes } = require("sequelize");

const SecurityLog = sequelize.define(
  "SecurityLog",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    threat_type: {
      type: DataTypes.ENUM(
        "sql_injection",
        "xss_attack",
        "auth_attack",
        "brute_force",
        "malformed_request",
        "suspicious_pattern",
        "privilege_escalation",
        "data_exfiltration",
        "ddos_attack",
        "malware_detected",
        "other"
      ),
      allowNull: false,
      defaultValue: "other",
    },
    severity: {
      type: DataTypes.ENUM("low", "medium", "high", "critical"),
      allowNull: false,
      defaultValue: "medium",
    },
    ip_address: {
      type: DataTypes.STRING(45), // IPv6 support
      allowNull: false,
      index: true,
    },
    user_agent: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      index: true,
    },
    endpoint: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    method: {
      type: DataTypes.ENUM("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"),
      allowNull: true,
    },
    request_body: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    request_params: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    request_query: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    response_status: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    error_message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    stack_trace: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    attack_signature: {
      type: DataTypes.STRING,
      allowNull: true, // Pattern/signature that triggered the alert
      index: true,
    },
    attack_details: {
      type: DataTypes.JSON,
      allowNull: true, // Contains detailed attack info
    },
    geolocation: {
      type: DataTypes.JSON,
      allowNull: true, // IP geolocation data
    },
    device_fingerprint: {
      type: DataTypes.STRING,
      allowNull: true,
      index: true,
    },
    session_id: {
      type: DataTypes.STRING,
      allowNull: true,
      index: true,
    },
    request_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    action_taken: {
      type: DataTypes.ENUM(
        "logged",
        "blocked",
        "rate_limited",
        "ip_banned",
        "account_locked",
        "manual_review"
      ),
      defaultValue: "logged",
    },
    is_resolved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      index: true,
    },
    resolution_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    resolved_by: {
      type: DataTypes.INTEGER, // Admin user ID who resolved it
      allowNull: true,
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSON,
      defaultValue: [],
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    tableName: "security_logs",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    indexes: [
      {
        fields: ["threat_type", "severity"],
      },
      {
        fields: ["createdAt"],
      },
      {
        fields: ["ip_address", "createdAt"],
      },
      {
        fields: ["user_id", "createdAt"],
      },
    ],
  }
);

module.exports = { SecurityLog };
