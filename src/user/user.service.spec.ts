import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { IUserRepository } from './user.repository';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('UserService', () => {
  let service: UserService;
  let userRepository: jest.Mocked<IUserRepository>;

  beforeEach(async () => {
    const userRepoMock = {
      findById: jest.fn(),
      save: jest.fn(),
      saveHistory: jest.fn(),
      findHistoryByUserId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: IUserRepository, useValue: userRepoMock },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userRepository = module.get(IUserRepository);
  });

  it('should charge point successfully', async () => {
    const userId = 1;
    const user = {
      id: userId,
      balance: 1000,
      name: 'User',
      createdAt: new Date(),
    };
    userRepository.findById.mockResolvedValue(user);

    const newBalance = await service.chargePoint(userId, 500);

    expect(newBalance).toBe(1500);
    expect(userRepository.save).toHaveBeenCalled();
    expect(userRepository.saveHistory).toHaveBeenCalled();
  });

  it('should throw BadRequestException for negative amount', async () => {
    await expect(service.chargePoint(1, -100)).rejects.toThrow(
      BadRequestException,
    );
  });
});
