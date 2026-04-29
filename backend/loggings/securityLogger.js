const { SecurityLog } = require("../models/SecurityLog");
const geoip = require("geoip-lite");
require("dotenv").config();

/**
 * In-memory store for tracking attack patterns
 * { ip_address | user_id | session_id: { count, firstAttempt, lastAttempt } }
 */
const attackPatternTracker = new Map();
const blockedIPs = new Set();
const lockedAccounts = new Set();
const rateLimitedIPs = new Map();

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  const cleanupAge = 5 * 60 * 1000; // 5 minutes

  for (const [key, value] of attackPatternTracker.entries()) {
    if (now - value.lastAttempt > cleanupAge) {
      attackPatternTracker.delete(key);
    }
  }

  // Clean up rate limit entries older than 1 hour
  for (const [key, value] of rateLimitedIPs.entries()) {
    if (now - value > 3600000) {
      rateLimitedIPs.delete(key);
    }
  }
}, 300000);

/**
 * Get user's IP address from request
 */
const getClientIP = (req) => {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
    req.headers["x-real-ip"] ||
    req.connection.remoteAddress ||
    "unknown"
  );
};

/**
 * Get geolocation data from IP
 */
const getGeoLocation = (ip) => {
  try {
    const geo = geoip.lookup(ip);
    return geo
      ? {
          country: geo.country,
          city: geo.city,
          timezone: geo.timezone,
          coords: geo.ll,
        }
      : null;
  } catch (err) {
    return null;
  }
};

/**
 * Detect SQL Injection patterns
 */
const detectSQLInjection = (data) => {
  if (!data) return null;

  const sqlKeywords = [
    /('|")\s*(OR|AND)\s*('|")/gi,
    /UNION.*SELECT/gi,
    /;\s*DROP\s+TABLE/gi,
    /EXEC\s*\(/gi,
    /xp_cmdshell/gi,
    /script\s*>\s*alert/gi,
    /--\s*$/gm,
    /1\s*=\s*1/g,
    /'\s*OR\s*'1'='1/gi,
  ];

  const dataStr = JSON.stringify(data).toLowerCase();

  for (let pattern of sqlKeywords) {
    if (pattern.test(dataStr)) {
      return {
        detected: true,
        pattern: pattern.source,
        suspiciousValue: dataStr.substring(0, 100),
      };
    }
  }

  return null;
};

/**
 * Detect XSS patterns
 */
const detectXSS = (data) => {
  if (!data) return null;

  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:\s*/gi,
    /on\w+\s*=/gi,
    /<iframe[^>]*>/gi,
    /<embed[^>]*>/gi,
    /<img[^>]*on\w+=/gi,
    /eval\s*\(/gi,
  ];

  const dataStr = JSON.stringify(data);

  for (let pattern of xssPatterns) {
    if (pattern.test(dataStr)) {
      return {
        detected: true,
        pattern: pattern.source,
        suspiciousValue: dataStr.substring(0, 100),
      };
    }
  }

  return null;
};

/**
 * Detect malformed/suspicious requests
 */
const detectMalformedRequest = (req) => {
  const issues = [];

  // Check for extremely large payloads
  const contentLength = parseInt(req.headers["content-length"], 10);
  if (contentLength && contentLength > 50 * 1024 * 1024) {
    issues.push("Payload exceeds 50MB limit");
  }

  // Check for null bytes in URL/body
  const fullBody = JSON.stringify(req.body || "");
  if (fullBody.includes("\x00")) {
    issues.push("Null bytes detected in request");
  }

  // Check for path traversal
  if (req.path && /\.\.[\/\\]/g.test(req.path)) {
    issues.push("Path traversal pattern detected");
  }

  // Check for command injection patterns
  const commandInjection =
    /[;&|`$(){}[\]<>\\]/g.test(JSON.stringify(req.body || ""));
  if (commandInjection) {
    issues.push("Command injection pattern detected");
  }

  return issues.length > 0 ? issues : null;
};

/**
 * Detect brute force / authentication attacks
 */
const trackAuthenticationAttempt = (identifier, success = false) => {
  if (!success) {
    const trackKey = `auth_${identifier}`;
    const now = Date.now();

    if (!attackPatternTracker.has(trackKey)) {
      attackPatternTracker.set(trackKey, {
        count: 0,
        firstAttempt: now,
        lastAttempt: now,
      });
    }

    const record = attackPatternTracker.get(trackKey);
    record.count++;
    record.lastAttempt = now;

    // 5 failed attempts in 2 minutes = brute force
    if (record.count >= 5 && now - record.firstAttempt < 2 * 60 * 1000) {
      return {
        isBruteForce: true,
        attempts: record.count,
        timeWindow: Math.round((now - record.firstAttempt) / 1000),
      };
    }
  }

  return null;
};

/**
 * Detect privilege escalation attempts
 */
const detectPrivilegeEscalation = (req, user) => {
  if (!user) return null;

  const suspiciousActions = [
    // Trying to modify admin settings with non-admin role
    {
      paths: ["/admin", "/superuser", "/system"],
      roles: ["customer", "sales_agent"],
    },
    // Trying to access other users' data
    {
      paths: ["/user", "/profile"],
      method: "GET",
      requiresOwnId: true,
    },
    // Trying to change roles or permissions
    {
      paths: ["/assign-role", "/update-permissions", "/change-role"],
      roles: ["customer", "sales_agent", "manager"],
    },
  ];

  for (let check of suspiciousActions) {
    if (
      check.roles &&
      check.roles.includes(user.role) &&
      check.paths.some((p) => req.path.includes(p))
    ) {
      return `Attempted ${req.method} on ${req.path} with insufficient privileges`;
    }
  }

  return null;
};

/**
 * Main security logging middleware
 */
const securityMiddleware = async (req, res, next) => {
  const clientIP = getClientIP(req);
  const userAgent = req.headers["user-agent"] || "Unknown";
  const hostData = {
    ip: clientIP,
    userAgent: userAgent,
  };

  // Track response
  let securityIssues = [];
  let threatType = null;
  let severity = "low";

  // Check if IP is blocked
  if (blockedIPs.has(clientIP)) {
    severity = "high";
    threatType = "suspicious_pattern";
    securityIssues.push("IP is in blocklist");

    try {
      await logSecurityEvent(req, {
        threatType: "suspicious_pattern",
        severity: "critical",
        actionTaken: "blocked",
        attackDetails: {
          reason: "IP in blocklist",
          clientIP,
        },
      });
    } catch (err) {
      console.error("Error logging blocked IP access:", err);
    }

    return res.status(403).json({ message: "Access Denied" });
  }

  // Check rate limiting
  if (rateLimitedIPs.has(clientIP)) {
    severity = "high";
    threatType = "ddos_attack";
    securityIssues.push("Rate limit exceeded");

    try {
      await logSecurityEvent(req, {
        threatType: "ddos_attack",
        severity: "high",
        actionTaken: "rate_limited",
      });
    } catch (err) {
      console.error("Error logging rate limit:", err);
    }

    return res.status(429).json({ message: "Too many requests" });
  }

  // 1️⃣ SQL Injection Detection
  const sqlInjectionCheck = detectSQLInjection(req.body);
  if (sqlInjectionCheck) {
    threatType = "sql_injection";
    severity = "critical";
    securityIssues.push(sqlInjectionCheck);
  }

  // 2️⃣ XSS Detection
  const xssCheck = detectXSS(req.body);
  if (xssCheck) {
    threatType = threatType || "xss_attack";
    severity = "critical";
    securityIssues.push(xssCheck);
  }

  // 3️⃣ Malformed Request Detection
  const malformedCheck = detectMalformedRequest(req);
  if (malformedCheck) {
    threatType = threatType || "malformed_request";
    severity = severity === "critical" ? "critical" : "high";
    securityIssues.push(...malformedCheck);
  }

  // 4️⃣ Privilege Escalation Detection
  if (req.user) {
    const privEscCheck = detectPrivilegeEscalation(req, req.user);
    if (privEscCheck) {
      threatType = threatType || "privilege_escalation";
      severity = "high";
      securityIssues.push(privEscCheck);
    }
  }

  // Log if any issues detected
  if (securityIssues.length > 0) {
    try {
      await logSecurityEvent(req, {
        threatType,
        severity,
        attackDetails: securityIssues,
        actionTaken: threatType === "sql_injection" ? "blocked" : "logged",
      });

      // Block critical threats
      if (severity === "critical") {
        return res.status(403).json({ message: "Request blocked due to security policy" });
      }
    } catch (err) {
      console.error("Error logging security event:", err);
    }
  }

  // Intercept response to check for errors
  const originalJson = res.json.bind(res);
  res.json = function (data) {
    // Log stack traces and errors
    if (data?.error || res.statusCode >= 500) {
      logSecurityEvent(req, {
        threatType: "other",
        severity: "medium",
        errorMessage: data?.error || data?.message,
        stackTrace: data?.stack || "",
        attackDetails: {
          responseStatus: res.statusCode,
          errorInfo: data,
        },
      }).catch((err) => console.error("Error logging error:", err));
    }

    return originalJson(data);
  };

  next();
};

/**
 * Log security event to database
 */
async function logSecurityEvent(req, options = {}) {
  try {
    const clientIP = getClientIP(req);
    const userAgent = req.headers["user-agent"] || "Unknown";
    const geoLocation = getGeoLocation(clientIP);

    const logData = {
      threat_type: options.threatType || "other",
      severity: options.severity || "low",
      ip_address: clientIP,
      user_agent: userAgent,
      user_id: req.user?.id || null,
      endpoint: req.path,
      method: req.method,
      request_body: sanitizeRequestData(req.body),
      request_params: req.params,
      request_query: req.query,
      response_status: options.responseStatus || 200,
      error_message: options.errorMessage || null,
      stack_trace: options.stackTrace || null,
      attack_details: options.attackDetails || null,
      geolocation: geoLocation,
      device_fingerprint: generateFingerprint(req),
      session_id: req.cookies?.sessionId || null,
      request_id: req.headers["x-request-id"] || null,
      action_taken: options.actionTaken || "logged",
      tags: options.tags || [],
      metadata: options.metadata || {},
    };

    await SecurityLog.create(logData);
  } catch (err) {
    console.error("❌ Failed to log security event:", err);
  }
}

/**
 * Sanitize sensitive data from request logs
 */
function sanitizeRequestData(data) {
  if (!data) return null;

  const sensitiveFields = [
    "password",
    "token",
    "secret",
    "api_key",
    "credit_card",
    "ssn",
    "pin",
    "private_key",
  ];

  const sanitized = JSON.parse(JSON.stringify(data));

  const sanitizeObject = (obj) => {
    for (let key in obj) {
      if (sensitiveFields.some((field) => key.toLowerCase().includes(field))) {
        obj[key] = "***REDACTED***";
      } else if (typeof obj[key] === "object" && obj[key] !== null) {
        sanitizeObject(obj[key]);
      }
    }
  };

  sanitizeObject(sanitized);
  return sanitized;
}

/**
 * Generate device fingerprint
 */
function generateFingerprint(req) {
  const crypto = require("crypto");
  const components = [
    req.headers["user-agent"],
    req.headers["accept-language"],
    req.headers["accept-encoding"],
    getClientIP(req),
  ]
    .filter(Boolean)
    .join("|");

  return crypto.createHash("sha256").update(components).digest("hex");
}

/**
 * Public functions for external use
 */
const SecurityManager = {
  logSecurityEvent,
  detectSQLInjection,
  detectXSS,
  detectMalformedRequest,
  trackAuthenticationAttempt,
  detectPrivilegeEscalation,
  blockIP: (ip, duration = 3600000) => {
    blockedIPs.add(ip);
    setTimeout(() => blockedIPs.delete(ip), duration);
  },
  unblockIP: (ip) => blockedIPs.delete(ip),
  rateLimit: (ip, duration = 60000) => {
    rateLimitedIPs.set(ip, Date.now());
    setTimeout(() => rateLimitedIPs.delete(ip), duration);
  },
  getBlockedIPs: () => Array.from(blockedIPs),
  getRateLimitedIPs: () => Array.from(rateLimitedIPs.keys()),
  getAttackPatterns: () => {
    const patterns = {};
    attackPatternTracker.forEach((value, key) => {
      patterns[key] = value;
    });
    return patterns;
  },
};

module.exports = {
  securityMiddleware,
  logSecurityEvent,
  SecurityManager,
  getClientIP,
};
