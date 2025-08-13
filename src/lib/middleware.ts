import { NextApiRequest, NextApiResponse } from 'next';
import { JwtPayload, ApiResponse } from '../types';
import { verifyToken } from '../utils/jwt'; // <-- Make sure you implement this

// Type for authenticated requests
export interface AuthenticatedRequest extends NextApiRequest {
  user: JwtPayload;
}

// Middleware wrapper for authentication
export const authenticate =
  (handler: (req: AuthenticatedRequest, res: NextApiResponse) => void | Promise<void>) =>
  async (req: NextApiRequest, res: NextApiResponse) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authorization token required'
      } satisfies ApiResponse);
    }

    try {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      return handler({ ...req, user: decoded } as AuthenticatedRequest, res);
    } catch {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      } satisfies ApiResponse);
    }
  };

// Request validator wrapper
export const validateRequest =
  (requiredFields: string[], handler: (req: NextApiRequest, res: NextApiResponse) => void | Promise<void>) =>
  (req: NextApiRequest, res: NextApiResponse) => {
    const missingFields = requiredFields.filter(
      field => req.body[field] === undefined || req.body[field] === null
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      } satisfies ApiResponse);
    }

    return handler(req, res);
  };

// Error handler wrapper
export const handleErrors =
  (handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>) =>
  async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      await handler(req, res);
    } catch (err) {
      const error = err as { name?: string; code?: number; message?: string };

      console.error('API Error:', error);

      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.message
        } satisfies ApiResponse);
      }

      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          error: 'Duplicate entry'
        } satisfies ApiResponse);
      }

      return res.status(500).json({
        success: false,
        error: 'Internal server error'
      } satisfies ApiResponse);
    }
  };
