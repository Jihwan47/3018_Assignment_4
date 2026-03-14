import express from "express";
import {
    accessLogger,
    errorLogger,
    consoleLogger,
} from "./api/v1/middleware/logger";
import errorHandler from "./api/v1/middleware/errorHandler";
//import postRoutes from "./api/v1/routes/postRoutes";
import healthRoutes from "./api/v1/routes/healthRoutes"
//import { loadEnvFile } from "node:process";
import loanRoutes from "../src/api/v1/routes/loanRoutes";
import userRoutes from "./api/v1/routes/userRoutes";
import adminRoutes from "./api/v1/routes/adminRoutes";
import morgan from "morgan";

const app = express();

// Logging middleware (should be applied early in the middleware stack)
if (process.env.NODE_ENV === "production") {
    // In production, log to files
    app.use(accessLogger);
    app.use(errorLogger);
} else {
    // In development, log to console for immediate feedback
    app.use(consoleLogger);
}

// Use Morgan for HTTP request logging
app.use(morgan("combined"));

// Body parsing middleware
app.use(express.json());
// Mount the admin routes
app.use("/api/v1/admin", adminRoutes);
// Mount the user routes
app.use("/api/v1/users", userRoutes);
// Mount the loanRoutes
app.use("/api/v1", loanRoutes);
// Mount the health routes
app.use("/api/v1", healthRoutes);

// Global error handling middleware (MUST be applied last)
app.use(errorHandler);

export default app;