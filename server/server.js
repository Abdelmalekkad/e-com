import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

// Load environment variables from server/.env regardless of execution directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

import passport from 'passport';
import './config/passport.js';
import { connectDB } from './config/db.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware Pipeline
// 1. Cross-Origin Resource Sharing: allow React frontend on port 5173
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);

// 2. General API Rate Limiting: 100 requests per 15 minutes per IP (protects before body parsing)
app.use('/api', generalLimiter);

// 3. Parse incoming JSON request bodies
app.use(express.json());

// 4. Initialize Passport Authentication
app.use(passport.initialize());

// 5. Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AutoZone DZ API is running',
    database: 'connected',
  });
});

// 6. Application API Routes
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);

// 7. Catch-all route for handling 404 Not Found
app.use(notFound);

// 8. Centralized Global Error Handler (must be mounted last with 4 arguments)
app.use(errorHandler);

// Start Server after connecting to MongoDB
const startServer = async () => {
  try {
    // Establish Database Connection first
    await connectDB();

    // Start Express listener once the database connection is verified
    app.listen(PORT, () => {
      console.log(`[Server] AutoZone DZ backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server Error] Failed to start server due to database connection error.');
    process.exit(1);
  }
};

startServer();
