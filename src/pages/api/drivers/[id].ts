import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { DriverModel } from '../../../models/Driver';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  await dbConnect();

  const { id } = req.query;

  switch (req.method) {
    case 'GET':
      const driver = await DriverModel.findOne({ id });
      if (!driver) {
        return res.status(404).json({
          success: false,
          error: 'Driver not found'
        });
      }
      return res.status(200).json({
        success: true,
        data: driver
      });

    case 'PUT':
      const updatedDriver = await DriverModel.findOneAndUpdate(
        { id },
        { ...req.body },
        { new: true, runValidators: true }
      );

      if (!updatedDriver) {
        return res.status(404).json({
          success: false,
          error: 'Driver not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: updatedDriver,
        message: 'Driver updated successfully'
      });

    case 'DELETE':
      const deletedDriver = await DriverModel.findOneAndDelete({ id });

      if (!deletedDriver) {
        return res.status(404).json({
          success: false,
          error: 'Driver not found'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Driver deleted successfully'
      });

    default:
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
  }
}

export default handleErrors(authenticate(handler));