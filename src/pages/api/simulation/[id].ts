import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { SimulationResultModel } from '../../../models/SimulationResult';
import { authenticate, AuthenticatedRequest, handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: AuthenticatedRequest, res: NextApiResponse<ApiResponse>) {
  await dbConnect();

  const { id } = req.query;

  switch (req.method) {
    case 'GET':
      const result = await SimulationResultModel.findById(id);
      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Simulation result not found'
        });
      }
      return res.status(200).json({
        success: true,
        data: result
      });

    case 'DELETE':
      const deletedResult = await SimulationResultModel.findByIdAndDelete(id);
      if (!deletedResult) {
        return res.status(404).json({
          success: false,
          error: 'Simulation result not found'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Simulation result deleted successfully'
      });

    default:
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
  }
}

export default handleErrors(authenticate(handler));
