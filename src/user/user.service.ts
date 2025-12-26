import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IUserRepository } from './user.repository';
import { User, PointHistory, TransactionType } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async chargePoint(userId: number, amount: number): Promise<number> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.balance += amount;
    await this.userRepository.save(user);

    const history = new PointHistory();
    history.userId = userId;
    history.amount = amount;
    history.type = TransactionType.CHARGE;
    history.createdAt = new Date();
    await this.userRepository.saveHistory(history);

    return user.balance;
  }

  async usePoint(userId: number, amount: number): Promise<number> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.balance < amount) {
      throw new BadRequestException('Not enough balance');
    }

    user.balance -= amount;
    await this.userRepository.save(user);

    const history = new PointHistory();
    history.userId = userId;
    history.amount = amount;
    history.type = TransactionType.USE;
    history.createdAt = new Date();
    await this.userRepository.saveHistory(history);

    return user.balance;
  }

  async getBalance(userId: number): Promise<number> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user.balance;
  }
}
