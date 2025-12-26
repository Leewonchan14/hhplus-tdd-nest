import {
  Controller,
  Get,
  Patch,
  Body,
  Headers,
  ParseIntPipe,
} from '@nestjs/common';
import { UserService } from './user.service';

@Controller('api/v1/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('balance')
  async getBalance(@Headers('user-id') userId: string) {
    const balance = await this.userService.getBalance(Number(userId));
    return { balance };
  }

  @Patch('balance/charge')
  async charge(
    @Headers('user-id') userId: string,
    @Body('amount') amount: number,
  ) {
    const newBalance = await this.userService.chargePoint(
      Number(userId),
      amount,
    );
    return { newBalance };
  }
}
