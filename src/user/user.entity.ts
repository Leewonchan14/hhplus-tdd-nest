export class User {
  id: number;
  name: string;
  balance: number;
  createdAt: Date;
}

export enum TransactionType {
  CHARGE = 'CHARGE',
  USE = 'USE',
}

export class PointHistory {
  id: number;
  userId: number;
  amount: number;
  type: TransactionType;
  createdAt: Date;
}
