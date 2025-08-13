import { User } from '../types';
import { Schema, model, models } from 'mongoose';
const UserSchema = new Schema<User>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ['manager'], default: 'manager' }
}, {
  timestamps: true
});

export const UserModel = models.User || model<User>('User', UserSchema);