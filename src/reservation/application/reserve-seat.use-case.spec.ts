import { Test, TestingModule } from '@nestjs/testing';
import { ReserveSeatUseCase } from './reserve-seat.use-case';
import { IReservationRepository } from '../domain/reservation.repository.interface';
import { IConcertRepository } from '../../concert/concert.repository';
import { SeatStatus } from '../../concert/concert.entity';
import { ReservationStatus } from '../domain/reservation.entity';
import { BadRequestException, ConflictException } from '@nestjs/common';

describe('ReserveSeatUseCase', () => {
  let useCase: ReserveSeatUseCase;
  let reservationRepository: jest.Mocked<IReservationRepository>;
  let concertRepository: jest.Mocked<IConcertRepository>;

  beforeEach(async () => {
    const reservationRepoMock = {
      save: jest.fn(),
      findById: jest.fn(),
      findBySeatId: jest.fn(),
    };
    const concertRepoMock = {
      findOptionsByConcertId: jest.fn(),
      findSeatsByOptionId: jest.fn(),
      findSeatById: jest.fn(),
      saveSeat: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReserveSeatUseCase,
        { provide: IReservationRepository, useValue: reservationRepoMock },
        { provide: IConcertRepository, useValue: concertRepoMock },
      ],
    }).compile();

    useCase = module.get<ReserveSeatUseCase>(ReserveSeatUseCase);
    reservationRepository = module.get(IReservationRepository);
    concertRepository = module.get(IConcertRepository);
  });

  it('should reserve a seat successfully', async () => {
    const userId = 1;
    const seatId = 101;
    const seat = {
      id: seatId,
      status: SeatStatus.AVAILABLE,
      price: 50000,
      optionId: 1,
      seatNo: 1,
    };

    concertRepository.findSeatById.mockResolvedValue(seat);
    reservationRepository.findBySeatId.mockResolvedValue(null);
    reservationRepository.save.mockImplementation(async (r) => r);

    const result = await useCase.execute(userId, seatId);

    expect(result.userId).toBe(userId);
    expect(result.seatId).toBe(seatId);
    expect(result.status).toBe(ReservationStatus.PENDING);
    expect(concertRepository.saveSeat).toHaveBeenCalled();
  });

  it('should throw BadRequestException if seat not found', async () => {
    concertRepository.findSeatById.mockResolvedValue(null);

    await expect(useCase.execute(1, 999)).rejects.toThrow(BadRequestException);
  });

  it('should throw ConflictException if seat is not available', async () => {
    const seat = {
      id: 101,
      status: SeatStatus.RESERVED,
      price: 50000,
      optionId: 1,
      seatNo: 1,
    };
    concertRepository.findSeatById.mockResolvedValue(seat);

    await expect(useCase.execute(1, 101)).rejects.toThrow(ConflictException);
  });

  it('should throw ConflictException if there is an active reservation', async () => {
    const seat = {
      id: 101,
      status: SeatStatus.AVAILABLE,
      price: 50000,
      optionId: 1,
      seatNo: 1,
    };
    const existingReservation = { isExpired: () => false } as any;

    concertRepository.findSeatById.mockResolvedValue(seat);
    reservationRepository.findBySeatId.mockResolvedValue(existingReservation);

    await expect(useCase.execute(1, 101)).rejects.toThrow(ConflictException);
  });
});
