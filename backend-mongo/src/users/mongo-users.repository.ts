import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, type Types } from 'mongoose';

import { type UserEntity } from './entities/user.entity.js';
import { UserDocument } from './schemas/user.schema.js';
import {
  type CreateUserData,
  type UpdateUserData,
  UsersRepository,
  type UserWithPassword,
} from './users.repository.js';

type LeanUser = UserDocument & { _id: Types.ObjectId };

const DUPLICATE_KEY_ERROR = 11000;

function toEntity(doc: LeanUser): UserEntity {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    isActive: doc.isActive,
    lastLoginAt: doc.lastLoginAt ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function toUserWithPassword(doc: LeanUser): UserWithPassword {
  return {
    user: toEntity(doc),
    passwordHash: doc.passwordHash,
    passwordChangedAt: doc.passwordChangedAt ?? null,
  };
}

@Injectable()
export class MongoUsersRepository extends UsersRepository {
  constructor(@InjectModel(UserDocument.name) private readonly userModel: Model<UserDocument>) {
    super();
  }

  async create(data: CreateUserData): Promise<UserEntity> {
    try {
      const created = await this.userModel.create(data);
      return toEntity(created.toObject<LeanUser>());
    } catch (error) {
      if ((error as { code?: number }).code === DUPLICATE_KEY_ERROR) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  async findById(id: string): Promise<UserEntity | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await this.userModel.findById(id).lean<LeanUser>().exec();
    return doc ? toEntity(doc) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const doc = await this.userModel.findOne({ email }).lean<LeanUser>().exec();
    return doc ? toEntity(doc) : null;
  }

  async findWithPasswordByEmail(email: string): Promise<UserWithPassword | null> {
    const doc = await this.userModel
      .findOne({ email })
      .select('+passwordHash +passwordChangedAt')
      .lean<LeanUser>()
      .exec();
    return doc ? toUserWithPassword(doc) : null;
  }

  async findWithPasswordById(id: string): Promise<UserWithPassword | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await this.userModel
      .findById(id)
      .select('+passwordHash +passwordChangedAt')
      .lean<LeanUser>()
      .exec();
    return doc ? toUserWithPassword(doc) : null;
  }

  async findMany({ skip, take }: { skip: number; take: number }) {
    const [docs, total] = await Promise.all([
      this.userModel
        .find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(take)
        .lean<LeanUser[]>()
        .exec(),
      this.userModel.countDocuments().exec(),
    ]);
    return { items: docs.map(toEntity), total };
  }

  async update(id: string, data: UpdateUserData): Promise<UserEntity | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await this.userModel
      .findByIdAndUpdate(id, { $set: data }, { returnDocument: 'after', runValidators: true })
      .lean<LeanUser>()
      .exec();
    return doc ? toEntity(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    if (!isValidObjectId(id)) return false;
    const result = await this.userModel.deleteOne({ _id: id }).exec();
    return result.deletedCount === 1;
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.userModel
      .updateOne(
        { _id: id },
        {
          $set: {
            passwordHash,
            passwordChangedAt: new Date(),
            resetTokenHash: null,
            resetTokenExpiresAt: null,
          },
        },
      )
      .exec();
  }

  async setPasswordResetToken(id: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.userModel
      .updateOne(
        { _id: id },
        { $set: { resetTokenHash: tokenHash, resetTokenExpiresAt: expiresAt } },
      )
      .exec();
  }

  async findByValidResetTokenHash(tokenHash: string): Promise<UserEntity | null> {
    const doc = await this.userModel
      .findOne({ resetTokenHash: tokenHash, resetTokenExpiresAt: { $gt: new Date() } })
      .lean<LeanUser>()
      .exec();
    return doc ? toEntity(doc) : null;
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userModel.updateOne({ _id: id }, { $set: { lastLoginAt: new Date() } }).exec();
  }
}
