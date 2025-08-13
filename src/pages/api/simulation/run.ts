import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { DriverModel } from '../../../models/Driver';
import { RouteModel } from '../../../models/Route';
import { OrderModel } from '../../../models/Order';
import { SimulationResultModel } from '../../../models/SimulationResult';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { SimulationEngine } from '../../../lib/simulationLogic';
import { ApiResponse, SimulationInput } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  await dbConnect();

  const { availableDrivers, routeStartTime, maxHoursPerDriver } = req.body as SimulationInput;

  // Validation
  if (!availableDrivers || !routeStartTime || !maxHoursPerDriver) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields: availableDrivers, routeStartTime, maxHoursPerDriver'
    });
  }

  if (typeof availableDrivers !== 'number' || availableDrivers <= 0) {
    return res.status(400).json({
      success: false,
      error: 'availableDrivers must be a positive number'
    });
  }

  if (typeof maxHoursPerDriver !== 'number' || maxHoursPerDriver <= 0) {
    return res.status(400).json({
      success: false,
      error: 'maxHoursPerDriver must be a positive number'
    });
  }

  try {
    // Fetch current data
    const [drivers, routes, orders] = await Promise.all([
      DriverModel.find({}),
      RouteModel.find({}),
      OrderModel.find({ status: 'pending' })
    ]);

    if (drivers.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No drivers available in the system'
      });
    }

    if (orders.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No pending orders to simulate'
      });
    }

    // Run simulation
    const simulationEngine = new SimulationEngine(drivers, routes, orders);
    const simulationParams = { availableDrivers, routeStartTime, maxHoursPerDriver };
    const result = simulationEngine.runSimulation(simulationParams);

    // Save simulation result
    const savedResult = new SimulationResultModel(result);
    await savedResult.save();

    return res.status(200).json({
      success: true,
      data: result,
      message: 'Simulation completed successfully'
    });

  } catch (error) {
    console.error('Simulation error:', error);
  
    if (error instanceof Error) {
      if (error.message.includes('must be between') || error.message.includes('must be in')) {
        return res.status(400).json({
          success: false,
          error: error.message
        });
      }
    }
  
    throw error; // Let the error handler deal with unexpected errors
  }
}

export default handleErrors(authenticate(handler));