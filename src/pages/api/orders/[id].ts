import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { OrderModel } from '../../../models/Order';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  await dbConnect();

  const { id } = req.query;

  switch (req.method) {
    case 'GET':
      const order = await OrderModel.findOne({ id });
      if (!order) {
        return res.status(404).json({
          success: false,
          error: 'Order not found'
        });
      }
      return res.status(200).json({
        success: true,
        data: order
      });

    case 'PUT':
      const updatedOrder = await OrderModel.findOneAndUpdate(
        { id },
        { ...req.body },
        { new: true, runValidators: true }
      );

      if (!updatedOrder) {
        return res.status(404).json({
          success: false,
          error: 'Order not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: updatedOrder,
        message: 'Order updated successfully'
      });

    case 'DELETE':
      const deletedOrder = await OrderModel.findOneAndDelete({ id });

      if (!deletedOrder) {
        return res.status(404).json({
          success: false,
          error: 'Order not found'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Order deleted successfully'
      });

    default:
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
  }
}

export default handleErrors(authenticate(handler));