import { User, PointHistory } from './user.entity';

export interface IUserRepository {
  findById(id: number): Promise<User | null>;
  save(user: User): Promise<User>;
  saveHistory(history: PointHistory): Promise<PointHistory>;
  findHistoryByUserId(userId: number): Promise<PointHistory[]>;
}

export const IUserRepository = Symbol('IUserRepository');
