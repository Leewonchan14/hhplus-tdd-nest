export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

export class Reservation {
  id: number;
  userId: number;
  seatId: number;
  status: ReservationStatus;
  reservedAt: Date;
  expiredAt: Date;

  static create(userId: number, seatId: number): Reservation {
    const reservation = new Reservation();
    reservation.userId = userId;
    reservation.seatId = seatId;
    reservation.status = ReservationStatus.PENDING;
    reservation.reservedAt = new Date();
    // 5 minutes expiration
    reservation.expiredAt = new Date(
      reservation.reservedAt.getTime() + 5 * 60 * 1000,
    );
    return reservation;
  }

  isExpired(): boolean {
    return new Date() > this.expiredAt;
  }

  confirm() {
    if (this.status !== ReservationStatus.PENDING) {
      throw new Error('Can only confirm pending reservations');
    }
    this.status = ReservationStatus.CONFIRMED;
  }
}
