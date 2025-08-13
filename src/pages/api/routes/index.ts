import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { RouteModel } from '../../../models/Route';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      const routes = await RouteModel.find({});
      return res.status(200).json({
        success: true,
        data: routes
      });

    case 'POST':
      const { id, distance, trafficLevel, baseTime } = req.body;

      if (!id || distance === undefined || !trafficLevel || baseTime === undefined) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: id, distance, trafficLevel, baseTime'
        });
      }

      if (!['Low', 'Medium', 'High'].includes(trafficLevel)) {
        return res.status(400).json({
          success: false,
          error: 'trafficLevel must be Low, Medium, or High'
        });
      }

      const newRoute = new RouteModel({
        id,
        distance,
        trafficLevel,
        baseTime
      });

      await newRoute.save();

      return res.status(201).json({
        success: true,
        data: newRoute,
        message: 'Route created successfully'
      });

    default:
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
  }
}

export default handleErrors(authenticate(handler));