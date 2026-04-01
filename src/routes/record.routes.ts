import { Router } from 'express';
import {
  createRecord,
  createRecordSchema,
  getAllRecords,
  updateRecord,
  updateRecordSchema,
  deleteRecord,
} from '../controllers/record.controller';
import { protect, restrictTo } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { Role } from '../models/User';

const router = Router();

// Protect all record routes
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Financial records management
 */

/**
 * @swagger
 * /api/records:
 *   get:
 *     summary: Get all records
 *     description: Retrieve records with pagination and filters. (Analysts & Admins)
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [INCOME, EXPENSE]
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of records
 */

/**
 * @swagger
 * /api/records:
 *   post:
 *     summary: Create a new record
 *     description: Admins only
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Record'
 *     responses:
 *       201:
 *         description: The created record
 */

// Analyst and Admin can read records
router.get('/', restrictTo(Role.ANALYST, Role.ADMIN), getAllRecords);

// Only Admin can create, update, delete records
router.post('/', restrictTo(Role.ADMIN), validate(createRecordSchema), createRecord);

/**
 * @swagger
 * /api/records/{id}:
 *   put:
 *     summary: Update an existing record
 *     description: Admins only
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               type:
 *                 type: string
 *               category:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: The updated record
 *   delete:
 *     summary: Soft delete a record
 *     description: Admins only
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Record successfully deleted
 */

router.route('/:id')
  .put(restrictTo(Role.ADMIN), validate(updateRecordSchema), updateRecord)
  .delete(restrictTo(Role.ADMIN), deleteRecord);

export default router;
