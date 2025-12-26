import { Controller, Post, Headers, Get, Query } from '@nestjs/common';
import { QueueService } from './queue.service';

@Controller('api/v1/queue')
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Post('token')
  async issueToken(@Headers('user-id') userId: string) {
    return this.queueService.issueToken(Number(userId));
  }

  @Get('status')
  async getStatus(@Query('token') token: string) {
    return this.queueService.getTokenStatus(token);
  }
}
