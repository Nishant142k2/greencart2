import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { SimulationResultModel } from '../../../models/SimulationResult';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  await dbConnect();

  const { limit = 10, page = 1 } = req.query;
  const limitNum = parseInt(limit as string);
  const pageNum = parseInt(page as string);

  if (limitNum <= 0 || pageNum <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Limit and page must be positive numbers'
    });
  }

  const skip = (pageNum - 1) * limitNum;

  const [results, total] = await Promise.all([
    SimulationResultModel
      .find({})
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limitNum),
    SimulationResultModel.countDocuments({})
  ]);

  return res.status(200).json({
    success: true,
    data: {
      results,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    }
  });
}

export default handleErrors(authenticate(handler));
