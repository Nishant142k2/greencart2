import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { RouteModel } from '../../../models/Route';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  await dbConnect();

  const { id } = req.query;

  switch (req.method) {
    case 'GET':
      const route = await RouteModel.findOne({ id });
      if (!route) {
        return res.status(404).json({
          success: false,
          error: 'Route not found'
        });
      }
      return res.status(200).json({
        success: true,
        data: route
      });

    case 'PUT':
      const updatedRoute = await RouteModel.findOneAndUpdate(
        { id },
        { ...req.body },
        { new: true, runValidators: true }
      );

      if (!updatedRoute) {
        return res.status(404).json({
          success: false,
          error: 'Route not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: updatedRoute,
        message: 'Route updated successfully'
      });

    case 'DELETE':
      const deletedRoute = await RouteModel.findOneAndDelete({ id });

      if (!deletedRoute) {
        return res.status(404).json({
          success: false,
          error: 'Route not found'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Route deleted successfully'
      });

    default:
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
  }
}

export default handleErrors(authenticate(handler));
