import { Controller, Post, Body, Headers, UseGuards } from '@nestjs/common';
import { ReserveSeatUseCase } from '../application/reserve-seat.use-case';
import { ProcessPaymentUseCase } from '../application/process-payment.use-case';

@Controller('api/v1')
export class ReservationController {
  constructor(
    private readonly reserveSeatUseCase: ReserveSeatUseCase,
    private readonly processPaymentUseCase: ProcessPaymentUseCase,
  ) {}

  @Post('reservations')
  async reserve(
    @Headers('user-id') userId: string,
    @Body('seatId') seatId: number,
  ) {
    return this.reserveSeatUseCase.execute(Number(userId), seatId);
  }

  @Post('payments')
  async pay(
    @Headers('user-id') userId: string,
    @Body('reservationId') reservationId: number,
  ) {
    return this.processPaymentUseCase.execute(reservationId, Number(userId));
  }
}
