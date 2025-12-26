import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IConcertRepository } from './concert.repository';
import { ConcertOption, Seat } from './concert.entity';

@Injectable()
export class ConcertService {
  constructor(
    @Inject(IConcertRepository)
    private readonly concertRepository: IConcertRepository,
  ) {}

  async getAvailableOptions(concertId: number): Promise<ConcertOption[]> {
    return this.concertRepository.findOptionsByConcertId(concertId);
  }

  async getAvailableSeats(optionId: number): Promise<Seat[]> {
    return this.concertRepository.findSeatsByOptionId(optionId);
  }

  async getSeat(seatId: number): Promise<Seat> {
    const seat = await this.concertRepository.findSeatById(seatId);
    if (!seat) {
      throw new NotFoundException('좌석을 찾을 수 없습니다.');
    }
    return seat;
  }
}
