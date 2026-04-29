const express = require("express");
const router = express.Router();
const {
  getAllSecurityLogs,
  getSecurityLogById,
  getSecurityDashboard,
  blockIP,
  unblockIP,
  getBlockedIPs,
  resolveSecurityLog,
  getAttackPatterns,
  exportSecurityLogs,
  getIPReputation,
} = require("../controllers/securityController");


// 📋 Get all security logs
router.get(
  "/security/logs",
 
  getAllSecurityLogs
);

// 📋 Get security log by ID
router.get(
  "/security/logs/:logId",
 
  getSecurityLogById
);

router.get(
  "/security/dashboard",
  
  getSecurityDashboard
);

router.put(
  "/security/logs/:logId/resolve",

  resolveSecurityLog
);


router.post(
  "/security/block-ip",
 
  blockIP
);

router.post(
  "/security/unblock-ip",

  unblockIP
);


router.get(
  "/security/blocked-ips",
 
  getBlockedIPs
);

// 📈 Get attack patterns
router.get(
  "/security/attack-patterns",
  // authenticate,
  // requireRole("admin", "superuser"),
  getAttackPatterns
);

// 📥 Export security logs (CSV/JSON)
router.get(
  "/security/export",
  // authenticate,
  // requireRole("admin", "superuser"),
  exportSecurityLogs
);

// 🔍 Get IP reputation and threat intelligence
router.get(
  "/security/ip-reputation",
  // authenticate,
  // requireRole("admin", "superuser"),
  getIPReputation
);

module.exports = router;
