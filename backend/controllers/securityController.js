const { SecurityLog } = require("../models/SecurityLog");
const { Op, sequelize } = require("sequelize");
const { SecurityManager } = require("../loggings/securityLogger");
require("dotenv").config();

/**
 * 🔒 Get all security logs (Admin only)
 */
exports.getAllSecurityLogs = async (req, res) => {
  try {
    const {
      threat_type,
      severity,
      ip_address,
      user_id,
      startDate,
      endDate,
      isResolved,
      page = 1,
      limit = 50,
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = req.query;

    // Build where clause
    const where = {};

    if (threat_type) where.threat_type = threat_type;
    if (severity) where.severity = severity;
    if (ip_address) where.ip_address = ip_address;
    if (user_id) where.user_id = parseInt(user_id);
    if (isResolved) where.is_resolved = isResolved === "true";

    // Date range filter
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await SecurityLog.findAndCountAll({
      where,
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset,
    });

    return res.status(200).json({
      success: true,
      message: "Security logs retrieved successfully",
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error("Error fetching security logs:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve security logs",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Get security log by ID
 */
exports.getSecurityLogById = async (req, res) => {
  try {
    const { logId } = req.params;

    if (!logId || isNaN(logId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid log ID",
      });
    }

    const log = await SecurityLog.findByPk(logId);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Security log not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Security log retrieved successfully",
      data: log,
    });
  } catch (err) {
    console.error("Error fetching security log:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve security log",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Get security dashboard statistics
 */
exports.getSecurityDashboard = async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7); // Last 7 days

    const [
      totalThreats,
      criticalThreats,
      highThreats,
      mediumThreats,
      lowThreats,
      threatsByType,
      topAttackingIPs,
      topAttackedEndpoints,
      unresolvedCount,
      recentThreats,
    ] = await Promise.all([
      // Total threats in last 7 days
      SecurityLog.count({
        where: { createdAt: { [Op.gte]: startDate } },
      }),

      // Threats by severity
      SecurityLog.count({
        where: {
          severity: "critical",
          createdAt: { [Op.gte]: startDate },
        },
      }),
      SecurityLog.count({
        where: {
          severity: "high",
          createdAt: { [Op.gte]: startDate },
        },
      }),
      SecurityLog.count({
        where: {
          severity: "medium",
          createdAt: { [Op.gte]: startDate },
        },
      }),
      SecurityLog.count({
        where: {
          severity: "low",
          createdAt: { [Op.gte]: startDate },
        },
      }),

      // Group by threat type
      SecurityLog.findAll({
        attributes: [
          "threat_type",
          [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        ],
        where: { createdAt: { [Op.gte]: startDate } },
        group: ["threat_type"],
        raw: true,
      }),

      // Top attacking IPs
      SecurityLog.findAll({
        attributes: [
          "ip_address",
          [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        ],
        where: { createdAt: { [Op.gte]: startDate } },
        group: ["ip_address"],
        order: [[sequelize.fn("COUNT", sequelize.col("id")), "DESC"]],
        limit: 10,
        raw: true,
      }),

      // Top attacked endpoints
      SecurityLog.findAll({
        attributes: [
          "endpoint",
          [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        ],
        where: { createdAt: { [Op.gte]: startDate } },
        group: ["endpoint"],
        order: [[sequelize.fn("COUNT", sequelize.col("id")), "DESC"]],
        limit: 10,
        raw: true,
      }),

      // Unresolved threats
      SecurityLog.count({
        where: {
          is_resolved: false,
          createdAt: { [Op.gte]: startDate },
        },
      }),

      // Recent threats (last 24 hours)
      SecurityLog.findAll({
        where: {
          createdAt: {
            [Op.gte]: new Date(new Date().setDate(new Date().getDate() - 1)),
          },
        },
        order: [["createdAt", "DESC"]],
        limit: 20,
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Security dashboard data retrieved successfully",
      data: {
        summary: {
          totalThreats,
          bySeverity: {
            critical: criticalThreats,
            high: highThreats,
            medium: mediumThreats,
            low: lowThreats,
          },
          unresolvedCount,
        },
        threatsByType,
        topAttackingIPs,
        topAttackedEndpoints,
        recentThreats,
        timeRange: {
          start: startDate,
          end: new Date(),
          label: "Last 7 days",
        },
      },
    });
  } catch (err) {
    console.error("Error fetching security dashboard:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve security dashboard",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Block an IP address
 */
exports.blockIP = async (req, res) => {
  try {
    const { ip_address, reason, duration = 3600000 } = req.body; // Default 1 hour

    if (!ip_address) {
      return res.status(400).json({
        success: false,
        message: "IP address is required",
      });
    }

    SecurityManager.blockIP(ip_address, duration);

    await SecurityLog.create({
      threat_type: "suspicious_pattern",
      severity: "high",
      ip_address,
      action_taken: "ip_banned",
      attack_details: { reason: reason || "Admin blocked" },
      metadata: { blocked_by_admin: req.user.id, duration },
    });

    return res.status(200).json({
      success: true,
      message: `IP ${ip_address} has been blocked`,
      data: { ip_address, duration },
    });
  } catch (err) {
    console.error("Error blocking IP:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to block IP",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Unblock an IP address
 */
exports.unblockIP = async (req, res) => {
  try {
    const { ip_address } = req.body;

    if (!ip_address) {
      return res.status(400).json({
        success: false,
        message: "IP address is required",
      });
    }

    SecurityManager.unblockIP(ip_address);

    return res.status(200).json({
      success: true,
      message: `IP ${ip_address} has been unblocked`,
      data: { ip_address },
    });
  } catch (err) {
    console.error("Error unblocking IP:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to unblock IP",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Get blocked/rate-limited IPs
 */
exports.getBlockedIPs = async (req, res) => {
  try {
    const blockedIPs = SecurityManager.getBlockedIPs();
    const rateLimitedIPs = SecurityManager.getRateLimitedIPs();

    return res.status(200).json({
      success: true,
      message: "Blocked IPs retrieved successfully",
      data: {
        blocked: blockedIPs,
        rateLimited: rateLimitedIPs,
      },
    });
  } catch (err) {
    console.error("Error fetching blocked IPs:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve blocked IPs",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Mark a security log as resolved
 */
exports.resolveSecurityLog = async (req, res) => {
  try {
    const { logId } = req.params;
    const { resolution_notes } = req.body;

    if (!logId || isNaN(logId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid log ID",
      });
    }

    const log = await SecurityLog.findByPk(logId);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Security log not found",
      });
    }

    log.is_resolved = true;
    log.resolution_notes = resolution_notes;
    log.resolved_by = req.user.id;
    log.resolved_at = new Date();

    await log.save();

    return res.status(200).json({
      success: true,
      message: "Security log marked as resolved",
      data: log,
    });
  } catch (err) {
    console.error("Error resolving security log:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to resolve security log",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Get attack patterns
 */
exports.getAttackPatterns = async (req, res) => {
  try {
    const patterns = SecurityManager.getAttackPatterns();

    return res.status(200).json({
      success: true,
      message: "Attack patterns retrieved successfully",
      data: patterns,
    });
  } catch (err) {
    console.error("Error fetching attack patterns:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve attack patterns",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * 🔒 Export security logs (CSV/JSON)
 */
exports.exportSecurityLogs = async (req, res) => {
  try {
    const { format = "json", threat_type, severity, startDate, endDate } =
      req.query;

    const where = {};
    if (threat_type) where.threat_type = threat_type;
    if (severity) where.severity = severity;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }

    const logs = await SecurityLog.findAll({ where });

    if (format === "csv") {
      const csv = convertToCSV(logs);
      res.header("Content-Type", "text/csv");
      res.header(
        "Content-Disposition",
        'attachment; filename="security-logs.csv"'
      );
      return res.send(csv);
    } else {
      res.header("Content-Type", "application/json");
      res.header(
        "Content-Disposition",
        'attachment; filename="security-logs.json"'
      );
      return res.send(JSON.stringify(logs, null, 2));
    }
  } catch (err) {
    console.error("Error exporting security logs:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to export security logs",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

/**
 * Convert logs to CSV format
 */
function convertToCSV(logs) {
  if (logs.length === 0) return "";

  const headers = [
    "ID",
    "Threat Type",
    "Severity",
    "IP Address",
    "User ID",
    "Endpoint",
    "Method",
    "Status",
    "Action Taken",
    "Created At",
  ];

  const rows = logs.map((log) => [
    log.id,
    log.threat_type,
    log.severity,
    log.ip_address,
    log.user_id || "N/A",
    log.endpoint,
    log.method,
    log.response_status,
    log.action_taken,
    log.createdAt,
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((field) => `"${field}"`).join(",")),
  ].join("\n");

  return csvContent;
}

/**
 * 🔒 Get IP reputation / threat intelligence
 */
exports.getIPReputation = async (req, res) => {
  try {
    const { ip_address } = req.query;

    if (!ip_address) {
      return res.status(400).json({
        success: false,
        message: "IP address is required",
      });
    }

    const logsData = await SecurityLog.findAll({
      where: { ip_address },
      attributes: [
        "threat_type",
        "severity",
        "createdAt",
        "action_taken",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["threat_type", "severity"],
      order: [["createdAt", "DESC"]],
      limit: 50,
    });

    const statistics = await SecurityLog.findOne({
      where: { ip_address },
      attributes: [
        [sequelize.fn("COUNT", sequelize.col("id")), "total_attacks"],
        [
          sequelize.fn(
            "COUNT",
            sequelize.where(
              sequelize.col("severity"),
              "=",
              "critical"
            )
          ),
          "critical_count",
        ],
      ],
      raw: true,
    });

    return res.status(200).json({
      success: true,
      message: "IP reputation data retrieved successfully",
      data: {
        ip_address,
        statistics,
        threatHistory: logsData,
      },
    });
  } catch (err) {
    console.error("Error fetching IP reputation:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve IP reputation",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};
