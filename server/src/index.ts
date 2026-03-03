/**
 * EvoSearch Lab — Express Server
 * Provides REST API for algorithm execution, presets, and sharing.
 * Real-time algorithm streaming via Socket.IO.
 */

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { createLogger, transports, format } from 'winston';
import { initDatabase } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import router from './routes';

// ─── Logger ──────────────────────────────────────────────────────────────────

const logger = createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  transports: [
    new transports.Console({
      format: format.combine(format.colorize(), format.simple()),
    }),
  ],
});

// ─── App Setup ───────────────────────────────────────────────────────────────

const app = express();
const httpServer = createServer(app);
const PORT = Number(process.env.PORT ?? 3000);

// Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(limiter);
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger(logger));

// API Routes
app.use('/api', router);

// Serve static client in production
const clientDist = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

// Error handler (must be last)
app.use(errorHandler(logger));

// ─── Socket.IO Events ────────────────────────────────────────────────────────

io.on('connection', socket => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('algorithm:start', data => {
    logger.info(`Algorithm start requested: ${JSON.stringify(data)}`);
    socket.emit('algorithm:session-created', { sessionId: `session_${Date.now()}` });
  });

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// ─── Database + Start ────────────────────────────────────────────────────────

async function start() {
  try {
    await initDatabase(logger);
    httpServer.listen(PORT, () => {
      logger.info(`EvoSearch Lab server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
