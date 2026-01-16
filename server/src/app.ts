import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import revenueCentersRouter from './routes/revenueCenters';
import menusRouter from './routes/menus';
import ordersRouter from './routes/orders';
import reportingRouter from './routes/reporting';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/revenue-centers', revenueCentersRouter);
app.use('/api/revenue-centers', menusRouter); // for /api/revenue-centers/:rcId/menus
app.use('/api/menus', menusRouter);
app.use('/api/menu-items', menusRouter); // for /api/menu-items/:itemId
app.use('/api/orders', ordersRouter);
app.use('/api/daily-close', reportingRouter);
app.use('/api/profit', reportingRouter);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);

  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation error',
      details: err.errors,
    });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

export default app;
