import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { IUserRepository } from './user.repository';

@Module({
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService, IUserRepository],
})
export class UserModule {}
