import { Module } from '@nestjs/common';
import { ReservationController } from './interfaces/reservation.controller';
import { ReserveSeatUseCase } from './application/reserve-seat.use-case';
import { ProcessPaymentUseCase } from './application/process-payment.use-case';
import { ConcertModule } from '../concert/concert.module';
import { UserModule } from '../user/user.module';
import { IReservationRepository } from './domain/reservation.repository.interface';
import { IPaymentRepository } from './domain/payment.repository.interface';

@Module({
  imports: [ConcertModule, UserModule],
  controllers: [ReservationController],
  providers: [ReserveSeatUseCase, ProcessPaymentUseCase],
})
export class ReservationModule {}
