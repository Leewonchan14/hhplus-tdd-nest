import { Reservation } from './reservation.entity';

export interface IReservationRepository {
  save(reservation: Reservation): Promise<Reservation>;
  findById(id: number): Promise<Reservation | null>;
  findBySeatId(seatId: number): Promise<Reservation | null>;
}

export const IReservationRepository = Symbol('IReservationRepository');
