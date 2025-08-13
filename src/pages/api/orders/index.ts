import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { OrderModel } from '../../../models/Order';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      const orders = await OrderModel.find({});
      return res.status(200).json({
        success: true,
        data: orders
      });

    case 'POST':
      const { id, valueRs, assignedRoute } = req.body;

      if (!id || valueRs === undefined || !assignedRoute) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: id, valueRs, assignedRoute'
        });
      }

      if (valueRs < 0) {
        return res.status(400).json({
          success: false,
          error: 'Order value must be positive'
        });
      }

      const newOrder = new OrderModel({
        id,
        valueRs,
        assignedRoute,
        status: 'pending'
      });

      await newOrder.save();

      return res.status(201).json({
        success: true,
        data: newOrder,
        message: 'Order created successfully'
      });

    default:
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
  }
}

export default handleErrors(authenticate(handler));