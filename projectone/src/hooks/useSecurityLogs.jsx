import { useState, useEffect, useCallback } from "react";
import { apiGet } from "../lib/api";

export function useSecurityLogs(filters = {}) {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchLogs = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const queryParams = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
          ...filters,
        });

        const res = await apiGet(`/security/logs?${queryParams}`);

        // ✅ AXIOS FIX: always use res.data
        const data = res.data;

        setLogs(data?.data || []);

        setPagination((prev) => ({
          ...prev,
          page,
          total: data?.pagination?.total || 0,
          totalPages: data?.pagination?.pages || 0,
        }));
      } catch (err) {
        console.error("Security logs error:", err);
        setError(err?.response?.data?.message || err.message);
        setLogs([]);
      } finally {
        setIsLoading(false);
      }
    },
    [filters, pagination.limit]
  );

  // initial load
  useEffect(() => {
    fetchLogs(1);
  }, [fetchLogs]);

  // refetch current page
  const refetch = useCallback(() => {
    fetchLogs(pagination.page);
  }, [fetchLogs, pagination.page]);

  // go to page
  const goToPage = useCallback(
    (page) => {
      fetchLogs(page);
    },
    [fetchLogs]
  );

  return {
    logs,
    isLoading,
    error,
    pagination,
    refetch,
    goToPage,
  };
}


// import { useState, useEffect, useCallback } from "react";
// // import { apiGet } from "@/lib/api";
// import {apiGet } from  "../lib/api"

// export function useSecurityLogs(filters = {}) {
//   const [logs, setLogs] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [pagination, setPagination] = useState({
//     page: 1,
//     limit: 20,
//     total: 0,
//     totalPages: 0,
//   });

//   const fetchLogs = useCallback(
//     async (page = 1) => {
//       setIsLoading(true);
//       try {
//         const queryParams = new URLSearchParams({
//           page,
//           limit: pagination.limit,
//           ...filters,
//         });

//         const response = await apiGet(`/security/logs?${queryParams}`);
//         console.log("🔒 Security logs response:", response);

//         if (response?.error) {
//           throw new Error(response.error);
//         }

//         setLogs(response?.data?.data || []);
//         setPagination({
//           page,
//           limit: pagination.limit,
//           total: response?.data?.pagination?.total || 0,
//           totalPages: response?.data?.pagination?.pages || 0,
//         });
//         setError(null);
//       } catch (err) {
//         console.error("Failed to fetch security logs:", err);
//         setError(err.message);
//         setLogs([]);
//       } finally {
//         setIsLoading(false);
//       }
//     },
//     [filters, pagination.limit]
//   );

//   useEffect(() => {
//     fetchLogs(1);
//   }, [fetchLogs]);

//   const refetch = useCallback(() => {
//     fetchLogs(pagination.page);
//   }, [fetchLogs, pagination.page]);

//   return {
//     logs,
//     isLoading,
//     error,
//     pagination,
//     refetch,
//     goToPage: (page) => fetchLogs(page),
//   };
// }