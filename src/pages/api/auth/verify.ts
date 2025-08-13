import { NextApiRequest, NextApiResponse } from 'next';
import { authenticate, AuthenticatedRequest } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      user: req.user
    }
  });
}

export default authenticate(handler);