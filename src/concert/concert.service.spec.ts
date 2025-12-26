import { Test, TestingModule } from '@nestjs/testing';
import { ConcertService } from './concert.service';
import { IConcertRepository } from './concert.repository';

describe('ConcertService', () => {
  let service: ConcertService;
  let concertRepository: jest.Mocked<IConcertRepository>;

  beforeEach(async () => {
    const concertRepoMock = {
      findOptionsByConcertId: jest.fn(),
      findSeatsByOptionId: jest.fn(),
      findSeatById: jest.fn(),
      saveSeat: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConcertService,
        { provide: IConcertRepository, useValue: concertRepoMock },
      ],
    }).compile();

    service = module.get<ConcertService>(ConcertService);
    concertRepository = module.get(IConcertRepository);
  });

  it('should get available options', async () => {
    const options = [
      { id: 1, concertId: 1, startAt: new Date(), maxSeats: 50 },
    ];
    concertRepository.findOptionsByConcertId.mockResolvedValue(options);

    const result = await service.getAvailableOptions(1);
    expect(result).toEqual(options);
  });
});
