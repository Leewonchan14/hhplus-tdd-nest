import { Concert, ConcertOption, Seat } from './concert.entity';

export interface IConcertRepository {
  findOptionsByConcertId(concertId: number): Promise<ConcertOption[]>;
  findSeatsByOptionId(optionId: number): Promise<Seat[]>;
  findSeatById(seatId: number): Promise<Seat | null>;
  saveSeat(seat: Seat): Promise<Seat>;
}

export const IConcertRepository = Symbol('IConcertRepository');
