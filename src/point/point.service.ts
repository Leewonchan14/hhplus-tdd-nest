import { Injectable } from '@nestjs/common';
import { PointHistoryTable } from '../database/pointhistory.table';
import { UserPointTable } from '../database/userpoint.table';

@Injectable()
export class PointService {
  constructor(
    private readonly userPointTable: UserPointTable,
    private readonly pointHistoryTable: PointHistoryTable,
  ) {}
  public async charge(userId: number, amount: number) {
    const findUserPoint = await this.userPointTable.selectById(userId);
    return this.userPointTable.insertOrUpdate(
      userId,
      findUserPoint.point + amount,
    );
  }
}
