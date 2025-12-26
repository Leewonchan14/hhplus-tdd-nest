import { Module } from '@nestjs/common';
import { QueueController } from './queue.controller';
import { QueueService } from './queue.service';
import { IQueueRepository } from './queue.repository';

@Module({
  controllers: [QueueController],
  providers: [QueueService],
  exports: [QueueService, IQueueRepository],
})
export class QueueModule {}
