import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { MongoUsersRepository } from './mongo-users.repository.js';
import { UserDocument, UserSchema } from './schemas/user.schema.js';
import { UsersController } from './users.controller.js';
import { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: UserDocument.name, schema: UserSchema }])],
  controllers: [UsersController],
  providers: [UsersService, { provide: UsersRepository, useClass: MongoUsersRepository }],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
