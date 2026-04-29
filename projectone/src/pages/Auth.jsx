import { useState } from "react";
import { useNavigate } from "react-router-dom";
export default function AuthPage() {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-xl p-6">

        {/* Tabs */}
        <div className="flex mb-6 bg-gray-700 rounded-lg overflow-hidden">
          <button
            onClick={() => setActiveTab("login")}
            className={`w-1/2 py-2 text-center transition ${
              activeTab === "login"
                ? "bg-blue-500 font-semibold"
                : "hover:bg-gray-600"
            }`}
          >
            Login
          </button>

          <button
            onClick={() => setActiveTab("signup")}
            className={`w-1/2 py-2 text-center transition ${
              activeTab === "signup"
                ? "bg-green-500 font-semibold"
                : "hover:bg-gray-600"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Forms */}
        {activeTab === "login" ? <LoginForm /> : <SignupForm />}
      </div>
    </div>
  );
}


function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");


  const [toast, setToast] = useState(null); // 🔥 toast state
  const navigate = useNavigate();

  const showToast = (message, type = "error") => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

   const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",  // cookies 
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
    
        showToast(data.message || "Login failed");
        return;
      }

      // ✅ success toast
      showToast("Login successful 🎉", "success");

      // 🚀 redirect after short delay
      setTimeout(() => {
        navigate("/dashboard");
      }, 500);

    } catch (err) {
      showToast("Something went wrong");
    }
  };

  
 return (<>

  {toast && (
  <div className="fixed top-5 right-5 z-50">
    <div
      className={`px-4 py-3 rounded-lg shadow-lg text-white transition
      ${toast.type === "error" ? "bg-red-500" : "bg-green-500"}`}
    >
      {toast.message}
    </div>
  </div>
)}
  <form
    className="space-y-5"
    onSubmit={handleLogin}
  >
    {/* Title */}
    <div className="text-center">
      <h2 className="text-2xl font-bold">Welcome Back 👋</h2>
      <p className="text-gray-400 text-sm mt-1">
        Login to continue
      </p>
    </div>

    {/* Email */}
    <div>
      <label className="text-sm text-gray-400">Email</label>
      <input
        type="email"
        placeholder="you@example.com"
        onChange={(e) => setEmail(e.target.value)}
        className="w-full mt-1 p-3 rounded-lg bg-gray-700 text-white 
        placeholder-gray-400 focus:outline-none focus:ring-2 
        focus:ring-blue-500 transition"
      />
    </div>

    {/* Password */}
    <div>
      <label className="text-sm text-gray-400">Password</label>
      <input
        type="password"
        placeholder="••••••••"
        onChange={(e) => setPassword(e.target.value)}
        className="w-full mt-1 p-3 rounded-lg bg-gray-700 text-white 
        placeholder-gray-400 focus:outline-none focus:ring-2 
        focus:ring-blue-500 transition"
      />
    </div>

    {/* Forgot password */}
    <div className="text-right">
      <span className="text-sm text-blue-400 hover:underline cursor-pointer">
        Forgot password?
      </span>
    </div>

    {/* Button */}
    <button
      type="submit"
      className="w-full bg-blue-500 hover:bg-blue-600 
      p-3 rounded-lg font-semibold transition duration-200 
      shadow-md hover:shadow-lg"
    >
      Login
    </button>

    {/* Footer */}
    <p className="text-center text-gray-400 text-sm">
      Don’t have an account?{" "}
      <span className="text-blue-400 cursor-pointer hover:underline">
        Sign up
      </span>
    </p>
  </form>
  </>
);
}


function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [toast, setToast] = useState(null);

const showToast = (message, type = "error") => {
  setToast({ message, type });

  setTimeout(() => {
    setToast(null);
  }, 3000);
};

const handleSignup = async (e) => {
  e.preventDefault();

  try {
    const res = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(data.message || "Signup failed");
      return;
    }

    // ✅ success
    showToast("Account created successfully 🎉", "success");

    // optional redirect
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 1000);

  } catch (err) {
    showToast("Something went wrong");
  }
};
return (
<>

  {toast && (
  <div className="fixed top-5 right-5 z-50">
    <div
      className={`px-4 py-3 rounded-lg shadow-lg text-white transition
      ${toast.type === "error" ? "bg-red-500" : "bg-green-500"}`}
    >
      {toast.message}
    </div>
  </div>
)}
  <form
    className="space-y-5"
    onSubmit={handleSignup}
  >
    {/* Title */}
    <div className="text-center">
      <h2 className="text-2xl font-bold">Create Account 🚀</h2>
      <p className="text-gray-400 text-sm mt-1">
        Join us and get started
      </p>
    </div>

    {/* Full Name */}
    <div>
      <label className="text-sm text-gray-400">Full Name</label>
      <input
        type="text"
        placeholder="John Doe"
        onChange={(e) => setName(e.target.value)}
        className="w-full mt-1 p-3 rounded-lg bg-gray-700 text-white 
        placeholder-gray-400 focus:outline-none focus:ring-2 
        focus:ring-green-500 transition"
      />
    </div>

    {/* Email */}
    <div>
      <label className="text-sm text-gray-400">Email</label>
      <input
        type="email"
        placeholder="you@example.com"
        onChange={(e) => setEmail(e.target.value)}
        className="w-full mt-1 p-3 rounded-lg bg-gray-700 text-white 
        placeholder-gray-400 focus:outline-none focus:ring-2 
        focus:ring-green-500 transition"
      />
    </div>

    {/* Password */}
    <div>
      <label className="text-sm text-gray-400">Password</label>
      <input
        type="password"
        placeholder="••••••••"
        onChange={(e) => setPassword(e.target.value)}
        className="w-full mt-1 p-3 rounded-lg bg-gray-700 text-white 
        placeholder-gray-400 focus:outline-none focus:ring-2 
        focus:ring-green-500 transition"
      />
    </div>

    {/* Button */}
    <button
      type="submit"
      className="w-full bg-green-500 hover:bg-green-600 
      p-3 rounded-lg font-semibold transition duration-200 
      shadow-md hover:shadow-lg"
    >
      Create Account
    </button>

    {/* Footer */}
    <p className="text-center text-gray-400 text-sm">
      Already have an account?{" "}
      <span className="text-green-400 cursor-pointer hover:underline">
        Login
      </span>
    </p>
  </form>
  </>
);
}