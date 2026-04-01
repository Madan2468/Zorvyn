import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';

/**
 * @swagger
 * components:
 *   schemas:
 *     Record:
 *       type: object
 *       required:
 *         - amount
 *         - type
 *         - category
 *         - date
 *         - createdBy
 *       properties:
 *         _id:
 *           type: string
 *           description: Auto-generated MongoDB ID
 *         amount:
 *           type: number
 *         type:
 *           type: string
 *           enum: [INCOME, EXPENSE]
 *         category:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *         notes:
 *           type: string
 *         isDeleted:
 *           type: boolean
 *         createdBy:
 *           type: string
 *           description: ID of the user who created it
 */

export enum RecordType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export interface IRecord extends Document {
  amount: number;
  type: RecordType;
  category: string;
  date: Date;
  notes?: string;
  isDeleted: boolean;
  createdBy: mongoose.Types.ObjectId | IUser;
  createdAt: Date;
  updatedAt: Date;
}

const recordSchema = new Schema<IRecord>(
  {
    amount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(RecordType),
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes to speed up filtering and aggregations
recordSchema.index({ date: -1 });
recordSchema.index({ type: 1 });
recordSchema.index({ category: 1 });

export const Record = mongoose.model<IRecord>('Record', recordSchema);
