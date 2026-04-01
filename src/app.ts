import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/error.middleware';
import { AppError } from './utils/errors';

// Route Imports
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import recordRoutes from './routes/record.routes';
import summaryRoutes from './routes/summary.routes';
import { setupSwagger } from './config/swagger';

import rateLimit from 'express-rate-limit';

const app = express();

// Rate Limiting (100 requests per 15 minutes)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again in 15 minutes!',
});

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use('/api', limiter);

// Build Swagger Docs
setupSwagger(app);

// Root Welcome Route
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome to the Zorvyn Finance Dashboard API! Navigate to /api-docs for complete Swagger documentation.',
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/summary', summaryRoutes);

// Unhandled Routes
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handling Middleware
app.use(errorHandler);

export default app;
