import {
  Inject,
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { IReservationRepository } from '../domain/reservation.repository.interface';
import { IPaymentRepository } from '../domain/payment.repository.interface';
import { Reservation, ReservationStatus } from '../domain/reservation.entity';
import { Payment } from '../domain/payment.entity';
import { IUserRepository } from '../../user/user.repository';
import { IConcertRepository } from '../../concert/concert.repository';
import { SeatStatus } from '../../concert/concert.entity';

@Injectable()
export class ProcessPaymentUseCase {
  constructor(
    @Inject(IReservationRepository)
    private readonly reservationRepository: IReservationRepository,
    @Inject(IPaymentRepository)
    private readonly paymentRepository: IPaymentRepository,
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
    @Inject(IConcertRepository)
    private readonly concertRepository: IConcertRepository,
  ) {}

  async execute(reservationId: number, userId: number): Promise<Payment> {
    // 1. Check reservation
    const reservation =
      await this.reservationRepository.findById(reservationId);
    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }
    if (reservation.userId !== userId) {
      throw new BadRequestException('User ID mismatch');
    }
    if (reservation.status !== ReservationStatus.PENDING) {
      throw new BadRequestException('Reservation is not pending');
    }
    if (reservation.isExpired()) {
      throw new BadRequestException('Reservation has expired');
    }

    // 2. Check seat price
    const seat = await this.concertRepository.findSeatById(reservation.seatId);
    if (!seat) {
      throw new NotFoundException('Seat not found');
    }

    // 3. Process payment (User point)
    const user = await this.userRepository.findById(userId);
    if (!user || user.balance < seat.price) {
      throw new BadRequestException('Insufficient balance');
    }

    user.balance -= seat.price;
    await this.userRepository.save(user);

    // 4. Confirm reservation and update seat
    reservation.confirm();
    await this.reservationRepository.save(reservation);

    seat.status = SeatStatus.RESERVED;
    await this.concertRepository.saveSeat(seat);

    // 5. Create payment record
    const payment = Payment.create(reservationId, seat.price);
    return this.paymentRepository.save(payment);
  }
}
