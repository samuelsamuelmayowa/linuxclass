const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const app = express();


app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// 🧠 Body + cookies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 📦 Routes
const authRoutes = require("./routes/auth.routes");
const securityRoutes = require('./routes/securityRoutes.js')

const blockIPMiddleware = require("./middlewares/blockIP.js");
const detectAttack = require("./middlewares/detectAttack");
const rateLimit = require("./middlewares/rateLimit");



// app.use("/api", blockIPMiddleware);
// app.use("/api", rateLimit);
// app.use("/api", detectAttack);

app.use('/api/',securityRoutes)
app.use("/api/auth", authRoutes);


// Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});