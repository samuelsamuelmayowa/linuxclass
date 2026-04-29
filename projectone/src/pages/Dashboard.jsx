import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
 

  const [active, setActive] = useState("home");
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth/profile", {
          credentials: "include", // 🔥 send cookie
        });

        if (!res.ok) {
          navigate("/"); // not logged in → go to login
          return;
        }

        const data = await res.json();
        setUser(data.user);
      } catch (err) {
        navigate("/");
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
  try {
    await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    navigate("/"); // go back to login page
  } catch (err) {
    console.log("Logout failed", err);
  }
};

  return (
    <div className="min-h-screen flex bg-gray-900 text-white">

      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 p-5 hidden md:block">
        <h1 className="text-2xl font-bold mb-8 text-blue-400">
          MyPanel ⚡
        </h1>

        <nav className="space-y-3">
          <button
            onClick={() => setActive("home")}
            className={`w-full text-left px-3 py-2 rounded-lg transition ${
              active === "home" ? "bg-blue-500" : "hover:bg-gray-700"
            }`}
          >
            Home
          </button>

          <button
            onClick={() => setActive("users")}
            className={`w-full text-left px-3 py-2 rounded-lg transition ${
              active === "users" ? "bg-blue-500" : "hover:bg-gray-700"
            }`}
          >
            Users
          </button>

          <button
            onClick={() => setActive("analytics")}
            className={`w-full text-left px-3 py-2 rounded-lg transition ${
              active === "analytics" ? "bg-blue-500" : "hover:bg-gray-700"
            }`}
          >
            Analytics
          </button>

        <button
  onClick={handleLogout}
  className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-500 mt-10 transition"
>
  Logout
</button>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">

        {/* Topbar */}
        <header className="flex justify-between items-center p-5 bg-gray-800 border-b border-gray-700">
          <h2 className="text-xl font-semibold capitalize">
            {active}
          </h2>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-500 rounded-full"></div>
         <span className="text-sm text-gray-300">
  {user?.email || "Loading..."}
</span>
          </div>
        </header>

        {/* Content */}
        <main className="p-6 space-y-6">

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card title="Total Users" value="1,240" />
            <Card title="Revenue" value="₦450,000" />
            <Card title="Active Sessions" value="320" />
          </div>

          {/* Panel */}
          <div className="bg-gray-800 p-6 rounded-xl">
           {active === "home" && (
  <div className="space-y-2">
    <p>Welcome back 🔥</p>
    <p className="text-gray-400 text-sm">
      Email: {user?.email}
    </p>
    <p className="text-gray-400 text-sm">
      User ID: {user?.id}
    </p>
  </div>
)}

            {active === "users" && (
              <p>User management panel coming soon 👥</p>
            )}

            {active === "analytics" && (
              <p>Analytics dashboard loading 📊</p>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}

/* Reusable Card Component */
function Card({ title, value }) {
  return (
    <div className="bg-gray-800 p-5 rounded-xl shadow hover:scale-[1.02] transition">
      <h3 className="text-gray-400 text-sm">{title}</h3>
      <p className="text-2xl font-bold mt-2 text-white">{value}</p>
    </div>
  );
}