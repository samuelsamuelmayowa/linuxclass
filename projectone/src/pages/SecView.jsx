import React, { useState } from "react";
// import { useSecurityLogs } from "@/hooks/useSecurityLogs";
import { useSecurityLogs } from "../hooks/useSecurityLogs";
import { AlertTriangle, Eye, Download, Shield, RefreshCw } from "lucide-react";

export function SecurityLogsViewer() {
  const [selectedLog, setSelectedLog] = useState(null);
  const [threatLevel, setThreatLevel] = useState("all");
  const [attackType, setAttackType] = useState("all");
  const [filters, setFilters] = useState({});

  const { logs, isLoading, error, pagination, refetch, goToPage } =
    useSecurityLogs(filters);

  const handleFilterChange = (level, type) => {
    const newFilters = {};
    if (level !== "all") newFilters.severity = level;
    if (type !== "all") newFilters.threat_type = type;
    setFilters(newFilters);
    setThreatLevel(level);
    setAttackType(type);
  };

  const badgeColor = (level) => {
    switch (level) {
      case "critical":
        return "bg-red-600";
      case "high":
        return "bg-orange-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const exportLogs = () => {
    const headers = [
      "ID",
      "Severity",
      "Threat Type",
      "IP Address",
      "Endpoint",
      "Method",
      "Timestamp",
    ];

    const rows = logs.map((log) => [
      log.id,
      log.severity,
      log.threat_type,
      log.ip_address,
      log.endpoint,
      log.method,
      new Date(log.createdAt).toISOString(),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${c}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "logs.csv";
    a.click();
  };

  if (error) {
    return (
      <div className="p-6 border border-red-500 rounded-lg bg-red-50">
        <h2 className="text-red-600 font-bold flex items-center gap-2">
          <AlertTriangle /> Error
        </h2>
        <p>{error}</p>
        <button
          onClick={refetch}
          className="mt-4 px-4 py-2 border rounded"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield /> Security Logs
        </h1>
        <p className="text-gray-500">
          Monitor attacks and suspicious activities
        </p>
      </div>

      {/* FILTERS */}
      <div className="flex flex-wrap gap-4">
        <select
          value={threatLevel}
          onChange={(e) =>
            handleFilterChange(e.target.value, attackType)
          }
          className="border px-3 py-2 rounded"
        >
          <option value="all">All Levels</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          value={attackType}
          onChange={(e) =>
            handleFilterChange(threatLevel, e.target.value)
          }
          className="border px-3 py-2 rounded"
        >
          <option value="all">All Attacks</option>
          <option value="sql_injection">SQL Injection</option>
          <option value="xss_attack">XSS</option>
          <option value="csrf">CSRF</option>
          <option value="brute_force">Brute Force</option>
        </select>

        <button
          onClick={refetch}
          className="px-4 py-2 border rounded flex items-center gap-2"
        >
          <RefreshCw size={16} /> Refresh
        </button>

        <button
          onClick={exportLogs}
          className="px-4 py-2 border rounded flex items-center gap-2"
        >
          <Download size={16} /> Export
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Severity</th>
              <th className="p-3">Type</th>
              <th className="p-3">IP</th>
              <th className="p-3">Endpoint</th>
              <th className="p-3">Method</th>
              <th className="p-3">Time</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="7" className="text-center p-6">
                  Loading...
                </td>
              </tr>
            ) : logs?.length ? (
              logs.map((log) => (
                <tr key={log.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">
                    <span
                      className={`text-white px-2 py-1 rounded text-xs ${badgeColor(
                        log.severity
                      )}`}
                    >
                      {log.severity}
                    </span>
                  </td>
                  <td className="p-3">{log.threat_type}</td>
                  <td className="p-3 font-mono text-xs">
                    {log.ip_address}
                  </td>
                  <td className="p-3">{log.endpoint}</td>
                  <td className="p-3">{log.method}</td>
                  <td className="p-3">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="text-blue-500"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center p-6 text-gray-500">
                  No logs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white w-full max-w-2xl p-6 rounded-lg space-y-4">
            <h2 className="text-lg font-bold">Log Details</h2>

            <div>
              <strong>IP:</strong> {selectedLog.ip_address}
            </div>
            <div>
              <strong>Endpoint:</strong> {selectedLog.endpoint}
            </div>
            <div>
              <strong>Error:</strong> {selectedLog.error_message}
            </div>

            <button
              onClick={() => setSelectedLog(null)}
              className="mt-4 px-4 py-2 border rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}