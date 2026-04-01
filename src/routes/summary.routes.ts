import { Router } from 'express';
import { getDashboardSummary } from '../controllers/summary.controller';
import { protect, restrictTo } from '../middlewares/auth.middleware';
import { Role } from '../models/User';

const router = Router();

// Protect route
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Summary
 *   description: Dashboard analytics
 */

/**
 * @swagger
 * /api/summary:
 *   get:
 *     summary: Retrieve dashboard analytics
 *     description: Returns total income, total expenses, net balance, category totals, and recent activity. Accessible by all authenticated roles.
 *     tags: [Summary]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Automatically aggregated dashboard summary
 *       401:
 *         description: Unauthorized
 */
// All roles (Viewer, Analyst, Admin) can access the summary APIs
router.get('/', restrictTo(Role.VIEWER, Role.ANALYST, Role.ADMIN), getDashboardSummary);

export default router;
