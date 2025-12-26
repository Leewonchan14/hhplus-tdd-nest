export class Concert {
  id: number;
  title: string;
  description: string;
  createdAt: Date;
}

export class ConcertOption {
  id: number;
  concertId: number;
  startAt: Date;
  maxSeats: number;
}

export enum SeatStatus {
  AVAILABLE = 'AVAILABLE',
  HELD = 'HELD',
  RESERVED = 'RESERVED',
}

export class Seat {
  id: number;
  optionId: number;
  seatNo: number;
  price: number;
  status: SeatStatus;
}
