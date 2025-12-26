import { QueueToken } from './queue.entity';

export interface IQueueRepository {
  save(token: QueueToken): Promise<QueueToken>;
  findByToken(token: string): Promise<QueueToken | null>;
  countWaitingBefore(createdAt: Date): Promise<number>;
  findActiveTokens(): Promise<QueueToken[]>;
  deleteExpiredTokens(now: Date): Promise<void>;
}

export const IQueueRepository = Symbol('IQueueRepository');
