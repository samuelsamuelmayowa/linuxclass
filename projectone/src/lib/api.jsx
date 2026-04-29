import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_HOME_OO;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// optional token storage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ACCESS_TOKEN");

  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
    config.withCredentials = false;
  } else {
    config.withCredentials = true;
  }

  return config;
});

export const apiGet = (url) => api.get(url);
export const apiPost = (url, data) => api.post(url, data);
export const apiPut = (url, data) => api.put(url, data);
export const apiDelete = (url) => api.delete(url);

export default api;
// // src/lib/api.js
// import axios from "axios";

// const API_BASE_URL = import.meta.env.VITE_HOME_OO;

// console.log(API_BASE_URL);

// export const api = axios.create({
//   baseURL: API_BASE_URL,
//   withCredentials: true, // ✅ cookies
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// // 🔐 Store CSRF token globally
// let csrfToken = null;

// api.interceptors.request.use(async (config) => {
//   const token = localStorage.getItem("ACCESS_TOKEN");

//   // ✅ MOBILE MODE
//   // if (token) {
//   //   config.headers.Authorization = `Bearer ${token}`;
//   //   config.withCredentials = false; // 🔥 VERY IMPORTANT
//   //   return config;
//   // }
//   if (token && token !== "undefined" && token !== "null") {
//   config.headers.Authorization = `Bearer ${token}`;
//   config.withCredentials = false;
// } else {
//   config.withCredentials = true;
// }

//   // ✅ WEB MODE (cookies + CSRF)
//   config.withCredentials = true;

//   // get csrf token if not already
// //   if (!csrfToken) {
// //     // const res = await fetch(`${API_BASE_URL}/csrf-token`, {
// //     //   credentials: "include",
// //     // });

// //     // const data = await res.json();
// //     // csrfToken = data.csrfToken;
// //   }

//   // attach csrf for unsafe methods
//   if (["post", "put", "delete", "patch"].includes(config.method)) {
//     config.headers["X-CSRF-Token"] = csrfToken;
//   }

//   return config;
// });
// // Optional helpers

// export const apiGet = (url) => api.get(url);
// export const apiPost = (url, data) => api.post(url, data);
// export const apiPut = (url, data) => api.put(url, data);
// export const apiDelete = (url) => api.delete(url);

// export default api;
