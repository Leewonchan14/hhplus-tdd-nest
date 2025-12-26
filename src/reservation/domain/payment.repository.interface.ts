import { Payment } from './payment.entity';

export interface IPaymentRepository {
  save(payment: Payment): Promise<Payment>;
}

export const IPaymentRepository = Symbol('IPaymentRepository');
