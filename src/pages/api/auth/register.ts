import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../lib/database';
import { UserModel } from '../../../models/User';
import { hashPassword } from '../../../lib/auth';
import { handleErrors } from '../../../lib/middleware';
import { ApiResponse } from '../../../types';

async function handler(req: NextApiRequest, res: NextApiResponse<ApiResponse>) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  await dbConnect();

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'Password must be at least 6 characters long'
    });
  }

  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      error: 'User already exists'
    });
  }

  const hashedPassword = await hashPassword(password);
  
  const user = new UserModel({
    email,
    password: hashedPassword,
    role: 'manager'
  });

  await user.save();

  res.status(201).json({
    success: true,
    message: 'User registered successfully'
  });
}

export default handleErrors(handler);