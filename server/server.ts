import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "node:path";

import { connectDB, PORT } from "./config";
import regRoutes from "./routes/reg";
import profileRoutes from "./routes/profile";
import { clerkMiddleware } from "@clerk/express";
import { healthCheck } from "./controllers/health.controller";

const app = express();
const isProd = process.env.NODE_ENV === "production";

// --------------------------------------------------
// 1. Middleware
// --------------------------------------------------

const allowedOrigin = isProd
  ? "https://helpme-car.herokuapp.com"
  : "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
// app.use(morgan("dev"));
morgan.token("path", (req) => (req.url ?? "").split("?")[0]);
app.use(
  morgan(":method :path :status :response-time ms - :res[content-length]")
);

// --------------------------------------------------
// 2. Clerk Authentication
// --------------------------------------------------

app.use(
  clerkMiddleware({
    publishableKey: process.env.VITE_CLERK_PUBLISHABLE_KEY,
    secretKey: process.env.CLERK_SECRET_KEY,
  })
);

// --------------------------------------------------
// 3. Routes
// --------------------------------------------------

app.use("/api/reg", regRoutes);
app.use("/api/profile", profileRoutes);

app.get("/healthcheck", healthCheck);

// --------------------------------------------------
// 4. API 404
// --------------------------------------------------

app.use("/api", (_req, res) => {
  res.status(404).json({
    message: "API endpoint not found",
  });
});

// --------------------------------------------------
// 5. Production Static Files and React Fallback
// --------------------------------------------------

if (isProd) {
  const clientBuildPath = path.resolve(process.cwd(), "dist");

  app.use(express.static(clientBuildPath));

  app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(clientBuildPath, "index.html"));
  });
}

// --------------------------------------------------
// 6. General 404
// --------------------------------------------------

app.use((_req, res) => {
  res.status(404).json({
    message: "Page not found",
  });
});

// --------------------------------------------------
// 7. Start Server after Database Connects
// --------------------------------------------------

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

    server.on("error", (err) => {
      console.error("HTTP server error:", err);
      process.exit(1);
    });

  } catch (err) {
    console.error("❌ Server startup failed:", err);
    process.exit(1);
  }
};

void startServer();


// import dotenv from "dotenv";
// dotenv.config();
// import express from 'express';
// import cors from 'cors';
// import morgan from 'morgan';
// import { connectDB, PORT } from './config';
// import regRoutes from './routes/reg';
// import profileRoutes from './routes/profile';
// import { clerkMiddleware } from "@clerk/express";
// import { healthCheck } from "./controllers/health.controller";
// import path from "node:path";

// const app = express();
// // Connect DB
// connectDB();
// // Middleware
// app.use(cors({ 
//   origin: process.env.NODE_ENV === 'production'
//           ? "https://helpme-car.herokuapp.com"
//           : "http://localhost:5173", 
//   credentials: true,
//   allowedHeaders: ["Content-Type", "Authorization"]
// }));
// app.use(express.json());
// app.use(morgan('dev'));


// // Clerk Middleware // Pass keys explicitly to the middleware
// app.use(clerkMiddleware({
//   publishableKey: process.env.VITE_CLERK_PUBLISHABLE_KEY,
//   secretKey: process.env.CLERK_SECRET_KEY,
// })); //This must be before the routes
// // Profile Route
// // Reg route
// app.use("/api/reg", regRoutes);
// // Example test route
// app.use("/api/profile", profileRoutes);
// app.get('/healthcheck', healthCheck);

// if (process.env.NODE_ENV === 'production') {
//   const root = process.cwd();
//   app.use(express.static(path.join(root, 'dist')));

//   // This is the Express 5 version of old '*'
//   app.get('*any', (req, res) => {
//     res.sendFile(path.resolve(root, 'dist', 'index.html'));
//   });
// }

// // Start Server
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });