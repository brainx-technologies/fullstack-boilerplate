import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { type HydratedDocument } from 'mongoose';

import { Role } from '../../common/enums/role.enum.js';

@Schema({ collection: 'users', timestamps: true })
export class UserDocument {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop({ type: Date, select: false, default: null })
  passwordChangedAt: Date | null;

  @Prop({ type: String, enum: Object.values(Role), default: Role.USER })
  role: Role;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Date, default: null })
  lastLoginAt: Date | null;

  @Prop({ type: String, select: false, default: null })
  resetTokenHash: string | null;

  @Prop({ type: Date, select: false, default: null })
  resetTokenExpiresAt: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

export type UserHydratedDocument = HydratedDocument<UserDocument>;

export const UserSchema = SchemaFactory.createForClass(UserDocument);
UserSchema.index({ createdAt: -1 });
UserSchema.index({ resetTokenHash: 1 }, { sparse: true });
