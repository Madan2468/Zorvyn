import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Record, RecordType } from '../models/Record';
import { AppError } from '../utils/errors';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive('Amount must be positive'),
    type: z.nativeEnum(RecordType),
    category: z.string().min(1, 'Category is required'),
    date: z.string().datetime({ message: 'Invalid datetime string' }),
    notes: z.string().optional(),
  }),
});

export const updateRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive().optional(),
    type: z.nativeEnum(RecordType).optional(),
    category: z.string().min(1).optional(),
    date: z.string().datetime().optional(),
    notes: z.string().optional(),
  }),
  params: z.object({
    id: z.string().length(24, 'Invalid record ID'),
  }),
});

export const createRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const newRecord = await Record.create({
      ...req.body,
      createdBy: req.user?._id,
    });

    res.status(201).json({
      status: 'success',
      data: {
        record: newRecord,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllRecords = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { type, category, search, startDate, endDate, limit = '20', page = '1' } = req.query;

    const filter: any = { isDeleted: false };
    if (type) filter.type = type;
    if (category) filter.category = category;
    
    // Search functionality using partial text match
    if (search) {
      filter.$or = [
        { category: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate as string);
      if (endDate) filter.date.$lte = new Date(endDate as string);
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const records = await Record.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'email role');

    const total = await Record.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      results: records.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
      data: {
        records,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const record = await Record.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false }, 
      req.body, 
      { new: true, runValidators: true }
    );

    if (!record) {
      return next(new AppError('No record found with that ID or it was deleted', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        record,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // Implementing Soft Delete
    const record = await Record.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!record) {
      return next(new AppError('No record found with that ID', 404));
    }

    res.status(200).json({
      status: 'success',
      message: 'Record successfully deleted.',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
