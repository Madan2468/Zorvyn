import { Response, NextFunction } from 'express';
import { Record, RecordType } from '../models/Record';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getDashboardSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Total Income & Total Expenses
    const totals = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    totals.forEach((t) => {
      if (t._id === RecordType.INCOME) totalIncome = t.totalAmount;
      if (t._id === RecordType.EXPENSE) totalExpenses = t.totalAmount;
    });

    const netBalance = totalIncome - totalExpenses;

    // 2. Category-wise totals (Expenses only for insights, usually)
    const categoryTotals = await Record.aggregate([
      { $match: { type: RecordType.EXPENSE, isDeleted: false } },
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    // 3. Recent activity (last 5 records)
    const recentActivity = await Record.find({ isDeleted: false })
      .sort({ date: -1, createdAt: -1 })
      .limit(5)
      .select('amount type category date notes');

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          totalIncome,
          totalExpenses,
          netBalance,
          categoryTotals,
          recentActivity,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
