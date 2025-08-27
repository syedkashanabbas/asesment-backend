import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import { testDBConnection } from "./config/db.js";  // import here
import tenantRoutes from "./routes/tenant.js";
import userRoutes from "./routes/user.js";
import notificationRoutes from "./routes/notification.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// Routes
import authRoutes from "./routes/auth.js";
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);



app.use("/api/tenants", tenantRoutes);
app.use("/api/users", userRoutes);

// Health Check
app.get("/", (req, res) => res.send("🚀 Server is running..."));

// Global Error Handler
import errorHandler from "./middleware/errorHandler.js";
app.use(errorHandler);

// Start server only if DB is alive
testDBConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });
});
