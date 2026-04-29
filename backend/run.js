const axios = require("axios");

const URL = "http://localhost:5000/api/auth/login";

const email = "test@example.com";

async function bruteForce() {
  console.log("🚀 Starting brute force test...\n");

  for (let i = 1; i <= 30; i++) {
    try {
      const res = await axios.post(URL, {
        email,
        password: "wrong_password_" + i,
      });

      console.log(`[${i}] SUCCESS:`, res.data);
    } catch (err) {
      console.log(
        `[${i}] FAIL:`,
        err.response?.status,
        err.response?.data?.message
      );
    }

    // small delay to simulate real attacker
    await new Promise((r) => setTimeout(r, 200));
  }

  console.log("\n✅ Done");
}

bruteForce();