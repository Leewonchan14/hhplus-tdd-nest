import { BadRequestException, Injectable } from '@nestjs/common';
import { PointHistoryTable } from '../database/pointhistory.table';
import { UserPointTable } from '../database/userpoint.table';
import { TransactionType } from './point.model';

@Injectable()
export class PointService {
  private chargeIsLock: Promise<unknown> = Promise.resolve();
  constructor(
    private readonly userPointTable: UserPointTable,
    private readonly pointHistoryTable: PointHistoryTable,
  ) {}
  public async charge(userId: number, amount: number) {
    const process = async (promise: Promise<unknown>) => {
      await promise;
      const findUserPoint = await this.userPointTable.selectById(userId);
      if (amount <= 0) {
        throw new BadRequestException('충전 포인트는 0보다 커야 합니다.');
      }

      await this.pointHistoryTable.insert(
        userId,
        amount,
        TransactionType.CHARGE,
        Date.now(),
      );

      return this.userPointTable.insertOrUpdate(
        userId,
        findUserPoint.point + amount,
      );
    };

    this.chargeIsLock = process(this.chargeIsLock);

    return this.chargeIsLock as Promise<ReturnType<typeof process>>;
  }

  public async use(userId: number, amount: number) {
    const findUserPoint = await this.userPointTable.selectById(userId);

    if (findUserPoint.point < amount) {
      throw new BadRequestException('포인트가 부족합니다.');
    }

    findUserPoint.point -= amount;
    await this.pointHistoryTable.insert(
      userId,
      amount,
      TransactionType.USE,
      Date.now(),
    );

    return findUserPoint;
  }

  public async findUserPointById(userId: number) {
    return this.userPointTable.selectById(userId);
  }

  public async getHistories(userId: number) {
    return this.pointHistoryTable.selectAllByUserId(userId);
  }
}
