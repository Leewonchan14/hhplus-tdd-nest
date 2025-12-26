import { Inject, Injectable } from '@nestjs/common';
import { IQueueRepository } from './queue.repository';
import { QueueToken, TokenStatus } from './queue.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class QueueService {
  constructor(
    @Inject(IQueueRepository)
    private readonly queueRepository: IQueueRepository,
  ) {}

  async issueToken(userId: number): Promise<QueueToken> {
    const token = new QueueToken();
    token.userId = userId;
    token.token = uuidv4();
    token.status = TokenStatus.WAITING;
    token.createdAt = new Date();
    // Default expired 5 minutes if it becomes ACTIVE.
    // For now, let's just set it far in the future or null if waiting?
    // ERD says WAITING | ACTIVE.

    return this.queueRepository.save(token);
  }

  async getTokenStatus(
    tokenStr: string,
  ): Promise<{ token: QueueToken; position: number }> {
    const token = await this.queueRepository.findByToken(tokenStr);
    if (!token) {
      throw new Error('Invalid token');
    }

    let position = 0;
    if (token.status === TokenStatus.WAITING) {
      position = await this.queueRepository.countWaitingBefore(token.createdAt);
    }

    return { token, position };
  }
}
