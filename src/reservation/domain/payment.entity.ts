export enum PaymentStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export class Payment {
  id: number;
  reservationId: number;
  amount: number;
  status: PaymentStatus;
  paidAt: Date;

  static create(reservationId: number, amount: number): Payment {
    const payment = new Payment();
    payment.reservationId = reservationId;
    payment.amount = amount;
    payment.status = PaymentStatus.SUCCESS;
    payment.paidAt = new Date();
    return payment;
  }
}
