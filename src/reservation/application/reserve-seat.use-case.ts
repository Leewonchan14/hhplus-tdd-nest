import {
  Inject,
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { IReservationRepository } from '../domain/reservation.repository.interface';
import { Reservation } from '../domain/reservation.entity';
import { IConcertRepository } from '../../concert/concert.repository';
import { SeatStatus } from '../../concert/concert.entity';

@Injectable()
export class ReserveSeatUseCase {
  constructor(
    @Inject(IReservationRepository)
    private readonly reservationRepository: IReservationRepository,
    @Inject(IConcertRepository)
    private readonly concertRepository: IConcertRepository,
  ) {}

  async execute(userId: number, seatId: number): Promise<Reservation> {
    // 1. Check if seat exists and is available
    const seat = await this.concertRepository.findSeatById(seatId);
    if (!seat) {
      throw new BadRequestException('Seat not found');
    }
    if (seat.status !== SeatStatus.AVAILABLE) {
      throw new ConflictException('Seat is not available');
    }

    // 2. Check if there's already an active reservation for this seat
    const existingReservation =
      await this.reservationRepository.findBySeatId(seatId);
    if (existingReservation && !existingReservation.isExpired()) {
      throw new ConflictException('Seat is already reserved');
    }

    // 3. Temporarily hold the seat
    seat.status = SeatStatus.HELD;
    await this.concertRepository.saveSeat(seat);

    // 4. Create reservation
    const reservation = Reservation.create(userId, seatId);
    return this.reservationRepository.save(reservation);
  }
}
