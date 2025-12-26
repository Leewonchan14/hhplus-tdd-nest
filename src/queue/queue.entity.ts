export enum TokenStatus {
  WAITING = 'WAITING',
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
}

export class QueueToken {
  id: number;
  userId: number;
  token: string;
  status: TokenStatus;
  expiredAt: Date;
  createdAt: Date;
}
