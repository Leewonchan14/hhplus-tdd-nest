import { PointHistoryTable } from '@/database/pointhistory.table';
import { UserPointTable } from '@/database/userpoint.table';
import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TransactionType } from './point.model';
import { PointService } from './point.service';

describe('PointService', () => {
  let service: PointService;
  let userDb: UserPointTable;
  let historyDb: PointHistoryTable;

  // 각 Table에 대한 Mock 객체 생성
  const mockUserPointTable = {
    selectById: jest.fn(),
    insertOrUpdate: jest.fn(),
  };

  const mockPointHistoryTable = {
    insert: jest.fn(),
    selectAllByUserId: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PointService,
        // 실제 DB 모듈 대신 Mock 객체를 주입
        { provide: UserPointTable, useValue: mockUserPointTable },
        { provide: PointHistoryTable, useValue: mockPointHistoryTable },
      ],
    }).compile();

    service = module.get<PointService>(PointService);
    userDb = module.get<UserPointTable>(UserPointTable);
    historyDb = module.get<PointHistoryTable>(PointHistoryTable);

    // 각 테스트 실행 전 Mock 객체의 상태를 초기화
    jest.clearAllMocks();
  });

  describe('charge', () => {
    it('신규 유저의 포인트를 충전하고, 충전된 포인트를 정확히 반환한다.', async () => {
      // given: 신규 사용자
      const userId = 2;
      const amountToCharge = 1000;

      // userDb.selectById가 null을 반환하여 신규 사용자임을 시뮬레이션
      mockUserPointTable.selectById.mockResolvedValue({
        id: userId,
        point: 0,
        updateMillis: Date.now(),
      });

      // userDb.insertOrUpdate가 새로운 사용자 정보를 반환하도록 설정
      mockUserPointTable.insertOrUpdate.mockResolvedValue({
        id: userId,
        point: amountToCharge,
        updateMillis: Date.now(),
      });

      // when: charge 메소드 호출
      const updatedUserPoint = await service.charge(userId, amountToCharge);

      // then: 충전된 포인트가 정확히 반환되어야 함
      expect(updatedUserPoint.point).toBe(amountToCharge);
    });

    it('기존 유저의 포인트를 충전하고, 충전 후 포인트를 정확히 반환한다.', async () => {
      // given: 500 포인트를 가진 기존 사용자
      const userId = 1;
      const initialPoint = 500;
      const amountToCharge = 1000;
      const updatedPoint = initialPoint + amountToCharge;

      // userDb.selectById가 기존 사용자 정보를 반환하도록 설정
      mockUserPointTable.selectById.mockResolvedValue({
        id: userId,
        point: initialPoint,
        updateMillis: Date.now(),
      });

      // userDb.insertOrUpdate가 업데이트된 사용자 정보를 반환하도록 설정
      mockUserPointTable.insertOrUpdate.mockResolvedValue({
        id: userId,
        point: updatedPoint,
        updateMillis: Date.now(),
      });

      // when: charge 메소드 호출
      const updatedUserPoint = await service.charge(userId, amountToCharge);

      // then: 충전 후의 포인트가 정확히 반환되어야 함
      expect(updatedUserPoint.point).toBe(updatedPoint);
    });

    it('충전할 포인트가 0보다 작거나 같을 경우 에러를 발생시킨다.', async () => {
      // given: 사용자 ID와 0 이하의 충전량
      const userId = 1;
      const amountToCharge = -100;

      // when & then: charge 메소드 호출 시 에러가 발생하는지 확인
      await expect(service.charge(userId, amountToCharge)).rejects.toThrow(
        new BadRequestException('충전 포인트는 0보다 커야 합니다.'),
      );

      // then: DB 관련 메소드가 호출되지 않아야 함
      expect(userDb.insertOrUpdate).not.toHaveBeenCalled();
      expect(historyDb.insert).not.toHaveBeenCalled();
    });

    it('충전시 기록이 남아야 함', async () => {
      // given: 사용자 ID와 충전량
      const userId = 1;
      const amountToCharge = 1000;

      const existUserPoint = {
        id: userId,
        point: 0,
        updateMillis: Date.now(),
      };

      const updatedUserPoint = {
        id: userId,
        point: amountToCharge,
        updateMillis: Date.now(),
      };

      // userDb.selectById가 기존 사용자 정보를 반환하도록 설정
      mockUserPointTable.selectById.mockResolvedValue(existUserPoint);

      // userDb.insertOrUpdate가 업데이트된 사용자 정보를 반환하도록 설정
      mockUserPointTable.insertOrUpdate.mockResolvedValue(updatedUserPoint);

      // history.insert 호출시 selectAllByUserId 는 하나 증가함
      mockPointHistoryTable.insert.mockResolvedValue({
        id: 1,
        userId: userId,
        amount: amountToCharge,
        type: TransactionType.CHARG,
        timeMillis: Date.now(),
      });

      mockPointHistoryTable.selectAllByUserId.mockResolvedValue([
        {
          id: 1,
          userId: userId,
          amount: amountToCharge,
          type: TransactionType.CHARG,
          timeMillis: Date.now(),
        },
      ]);

      // when: charge 메소드 호출
      await service.charge(userId, amountToCharge);

      // then: 기록이 남아야 함
      expect(historyDb.insert).toHaveBeenCalledWith(
        userId,
        amountToCharge,
        TransactionType.CHARG,
        expect.any(Number),
      );

      const history = await historyDb.selectAllByUserId(userId);
      expect(history).toHaveLength(1);
      expect(history[0].type).toBe(TransactionType.CHARG);
    });

    it('동시에 동일한 유저의 충전은 한번에 한번씩 되어야함', async () => {
      // given: 동일한 사용자 ID와 여러 충전 요청
      const userId = 1;
      const initialPoint = 1000;
      const chargeAmount = 500;

      // 동시성 문제를 시뮬레이션 - 모든 요청이 동일한 초기 포인트를 읽음
      mockUserPointTable.selectById
        .mockResolvedValueOnce({
          id: userId,
          point: initialPoint,
        })
        .mockResolvedValueOnce({
          id: userId,
          point: initialPoint + chargeAmount,
        })
        .mockResolvedValueOnce({
          id: userId,
          point: initialPoint + chargeAmount + chargeAmount,
        });

      // insertOrUpdate는 각각 다른 포인트로 업데이트하려고 시도
      mockUserPointTable.insertOrUpdate
        .mockResolvedValueOnce({
          id: userId,
          point: initialPoint + chargeAmount * 1, // 1500
        })
        .mockResolvedValueOnce({
          id: userId,
          point: initialPoint + chargeAmount * 2, // 1500 (잘못된 결과 - race condition)
        })
        .mockResolvedValueOnce({
          id: userId,
          point: initialPoint + chargeAmount * 3, // 1500 (잘못된 결과 - race condition)
        });

      // when: 동시에 3번의 충전 요청을 보냄
      const promises = [
        service.charge(userId, chargeAmount),
        service.charge(userId, chargeAmount),
        service.charge(userId, chargeAmount),
      ];

      const results = await Promise.all(promises);

      // then: 현재 구현에서는 race condition으로 인해 잘못된 결과가 나옴
      expect(results).toHaveLength(3);

      // 모든 메소드가 3번씩 호출되어야 함
      expect(mockUserPointTable.selectById).toHaveBeenCalledTimes(3);
      expect(mockUserPointTable.insertOrUpdate).toHaveBeenCalledTimes(3);
      expect(mockPointHistoryTable.insert).toHaveBeenCalledTimes(3);

      // 충전이 제대로된 값으로 되어야함
      expect(results[0].point).toBe(1500);
      expect(results[1].point).toBe(2000);
      expect(results[2].point).toBe(2500);

      // insertOrUpdate가 모두 동일한 잘못된 포인트 값으로 호출됨 (race condition)
      expect(mockUserPointTable.insertOrUpdate).toHaveBeenNthCalledWith(
        1,
        userId,
        1500,
      );
      expect(mockUserPointTable.insertOrUpdate).toHaveBeenNthCalledWith(
        2,
        userId,
        2000,
      ); // 잘못된 값
      expect(mockUserPointTable.insertOrUpdate).toHaveBeenNthCalledWith(
        3,
        userId,
        2500,
      ); // 잘못된 값
    });
  });

  describe('use', () => {
    it('충분한 잔고가 있는 사용자는 포인트가 차감된다.', async () => {
      // given: 사용자 ID와 차감할 포인트
      const userId = 1;
      const amountToUse = 1000;

      // userDb.selectById가 기존 사용자 정보를 반환하도록 설정
      mockUserPointTable.selectById.mockResolvedValue({
        id: userId,
        point: amountToUse,
        updateMillis: Date.now(),
      });

      // userDb.insertOrUpdate가 업데이트된 사용자 정보를 반환하도록 설정
      mockUserPointTable.insertOrUpdate.mockResolvedValue({
        id: userId,
        point: 0,
        updateMillis: Date.now(),
      });

      // when: use 메소드 호출
      const updatedUserPoint = await service.use(userId, amountToUse);
      expect(updatedUserPoint.point).toBe(0);
    });

    it('잔고가 없다면 BadRequestException을 발생시킨다.', async () => {
      // given: 사용자 ID와 차감할 포인트
      const userId = 1;
      const amountToUse = 1000;

      // userDb.selectById가 기존 사용자 정보를 반환하도록 설정
      mockUserPointTable.selectById.mockResolvedValue({
        id: userId,
        point: 0,
        updateMillis: Date.now(),
      });

      // when & then: use 메소드 호출 시 에러가 발생하는지 확인
      await expect(service.use(userId, amountToUse)).rejects.toThrow(
        new BadRequestException('포인트가 부족합니다.'),
      );
      // then: DB 관련 메소드가 호출되지 않아야 함
      expect(userDb.insertOrUpdate).not.toHaveBeenCalled();
      expect(historyDb.insert).not.toHaveBeenCalled();
    });

    it('사용시 기록이 남아야 함', async () => {
      // given: 사용자 ID와 사용할 포인트
      const userId = 1;
      const amountToUse = 1000;

      // userDb.selectById가 기존 사용자 정보를 반환하도록 설정
      mockUserPointTable.selectById.mockResolvedValue({
        id: userId,
        point: 1000,
        updateMillis: Date.now(),
      });

      mockPointHistoryTable;

      // when use를 사용했을떄
      await service.use(userId, amountToUse);

      // then 기록하는 메소드가 호출되어야 함
      expect(historyDb.insert).toHaveBeenCalledWith(
        userId,
        amountToUse,
        TransactionType.USE,
        expect.any(Number),
      );
    });
  });

  describe('findUserPointById', () => {
    it('조회가 정상적으로 되어야 한다.', async () => {
      //given: 사용자 ID
      const userId = 111;
      const point = 11;

      // when: userDb.selectById가 신규 사용자에 대해 기본값을 반환하도록 설정
      mockUserPointTable.selectById.mockResolvedValue({
        id: userId,
        point,
        updateMillis: Date.now(),
      });

      // when: findById 메소드 호출
      const result = await service.findUserPointById(userId);

      // then: 정상적으로 조회되어햐 한다.
      expect(result.id).toBe(userId);
      expect(result.point).toBe(point);
      expect(mockUserPointTable.selectById).toHaveBeenCalledWith(userId);
    });

    it('신규 사용자 조회시 0 포인트로 조회된다', async () => {
      // given: point ID
      const userId = 999;

      // userDb.selectById가 신규 사용자에 대해 기본값을 반환하도록 설정
      mockUserPointTable.selectById.mockResolvedValue({
        id: userId,
        point: 0,
        updateMillis: Date.now(),
      });

      // when: findById 메소드 호출
      const result = await service.findUserPointById(userId);

      // then: 0 포인트로 조회되어야 함
      expect(result.id).toBe(userId);
      expect(result.point).toBe(0);
      expect(mockUserPointTable.selectById).toHaveBeenCalledWith(userId);
    });
  });

  describe('getHistories', () => {
    it('사용자의 포인트 사용/충전 이력을 조회할 수 있다', async () => {
      // given: 사용자 ID와 예상 이력
      const userId = 1;
      const expectedHistory = [
        {
          id: 1,
          userId: userId,
          amount: 1000,
          type: TransactionType.CHARG,
          timeMillis: Date.now() - 1000,
        },
        {
          id: 2,
          userId: userId,
          amount: 500,
          type: TransactionType.USE,
          timeMillis: Date.now(),
        },
      ];

      // historyDb.selectAllByUserId가 이력을 반환하도록 설정
      mockPointHistoryTable.selectAllByUserId.mockResolvedValue(
        expectedHistory,
      );

      // when: getHistory 메소드 호출
      const result = await service.getHistories(userId);

      // then: 올바른 이력이 반환되어야 함
      expect(result).toEqual(expectedHistory);
      expect(result).toHaveLength(2);
      expect(result[0].type).toBe(TransactionType.CHARG);
      expect(result[1].type).toBe(TransactionType.USE);
      expect(mockPointHistoryTable.selectAllByUserId).toHaveBeenCalledWith(
        userId,
      );
    });

    it('이력이 없는 사용자의 경우 빈 배열을 반환한다', async () => {
      // given: 이력이 없는 사용자 ID
      const userId = 999;

      // historyDb.selectAllByUserId가 빈 배열을 반환하도록 설정
      mockPointHistoryTable.selectAllByUserId.mockResolvedValue([]);

      // when: getHistory 메소드 호출
      const result = await service.getHistories(userId);

      // then: 빈 배열이 반환되어야 함
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
      expect(mockPointHistoryTable.selectAllByUserId).toHaveBeenCalledWith(
        userId,
      );
    });
  });
});
