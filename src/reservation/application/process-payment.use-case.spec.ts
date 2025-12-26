import { Test, TestingModule } from '@nestjs/testing';
import { ProcessPaymentUseCase } from './process-payment.use-case';
import { IReservationRepository } from '../domain/reservation.repository.interface';
import { IPaymentRepository } from '../domain/payment.repository.interface';
import { IUserRepository } from '../../user/user.repository';
import { IConcertRepository } from '../../concert/concert.repository';
import { Reservation, ReservationStatus } from '../domain/reservation.entity';
import { SeatStatus } from '../../concert/concert.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PaymentStatus } from '../domain/payment.entity';

describe('ProcessPaymentUseCase', () => {
  let useCase: ProcessPaymentUseCase;
  let reservationRepository: jest.Mocked<IReservationRepository>;
  let paymentRepository: jest.Mocked<IPaymentRepository>;
  let userRepository: jest.Mocked<IUserRepository>;
  let concertRepository: jest.Mocked<IConcertRepository>;

  beforeEach(async () => {
    const reservationRepoMock = {
      save: jest.fn(),
      findById: jest.fn(),
      findBySeatId: jest.fn(),
    };
    const paymentRepoMock = { save: jest.fn() };
    const userRepoMock = {
      findById: jest.fn(),
      save: jest.fn(),
      saveHistory: jest.fn(),
      findHistoryByUserId: jest.fn(),
    };
    const concertRepoMock = {
      findSeatById: jest.fn(),
      saveSeat: jest.fn(),
      findOptionsByConcertId: jest.fn(),
      findSeatsByOptionId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessPaymentUseCase,
        { provide: IReservationRepository, useValue: reservationRepoMock },
        { provide: IPaymentRepository, useValue: paymentRepoMock },
        { provide: IUserRepository, useValue: userRepoMock },
        { provide: IConcertRepository, useValue: concertRepoMock },
      ],
    }).compile();

    useCase = module.get<ProcessPaymentUseCase>(ProcessPaymentUseCase);
    reservationRepository = module.get(IReservationRepository);
    paymentRepository = module.get(IPaymentRepository);
    userRepository = module.get(IUserRepository);
    concertRepository = module.get(IConcertRepository);
  });

  it('should process payment successfully', async () => {
    const userId = 1;
    const reservationId = 10;
    const seatId = 101;
    const price = 50000;

    const reservation = Reservation.create(userId, seatId);
    reservation.id = reservationId;

    const seat = {
      id: seatId,
      price,
      status: SeatStatus.HELD,
      optionId: 1,
      seatNo: 1,
    };
    const user = {
      id: userId,
      balance: 100000,
      name: 'Test User',
      createdAt: new Date(),
    };

    reservationRepository.findById.mockResolvedValue(reservation);
    concertRepository.findSeatById.mockResolvedValue(seat);
    userRepository.findById.mockResolvedValue(user);
    paymentRepository.save.mockImplementation(async (p) => p);

    const result = await useCase.execute(reservationId, userId);

    expect(result.status).toBe(PaymentStatus.SUCCESS);
    expect(user.balance).toBe(50000);
    expect(reservation.status).toBe(ReservationStatus.CONFIRMED);
    expect(seat.status).toBe(SeatStatus.RESERVED);
    expect(paymentRepository.save).toHaveBeenCalled();
  });

  it('should throw BadRequestException if balance is insufficient', async () => {
    const userId = 1;
    const reservation = Reservation.create(userId, 101);
    const seat = {
      id: 101,
      price: 50000,
      status: SeatStatus.HELD,
      optionId: 1,
      seatNo: 1,
    };
    const user = {
      id: userId,
      balance: 10000,
      name: 'Test User',
      createdAt: new Date(),
    };

    reservationRepository.findById.mockResolvedValue(reservation);
    concertRepository.findSeatById.mockResolvedValue(seat);
    userRepository.findById.mockResolvedValue(user);

    await expect(useCase.execute(1, userId)).rejects.toThrow(
      BadRequestException,
    );
  });
});
