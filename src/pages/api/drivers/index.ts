import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { DriverModel } from '../../../models/Driver';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse, Driver } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      const drivers = await DriverModel.find({});
      return res.status(200).json({
        success: true,
        data: drivers
      });

    case 'POST':
      const { id, name, currentShiftHours, past7DayWorkHours } = req.body;

      if (!id || !name || currentShiftHours === undefined || !past7DayWorkHours) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: id, name, currentShiftHours, past7DayWorkHours'
        });
      }

      if (!Array.isArray(past7DayWorkHours) || past7DayWorkHours.length !== 7) {
        return res.status(400).json({
          success: false,
          error: 'past7DayWorkHours must be an array of 7 numbers'
        });
      }

      const newDriver = new DriverModel({
        id,
        name,
        currentShiftHours,
        past7DayWorkHours
      });

      await newDriver.save();

      return res.status(201).json({
        success: true,
        data: newDriver,
        message: 'Driver created successfully'
      });

    default:
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
  }
}

export default handleErrors(authenticate(handler)) ;