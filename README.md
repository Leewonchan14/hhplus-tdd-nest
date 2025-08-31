# 동시성 제어 방식 분석 보고서

### 1. 구현된 동시성 제어 패턴

#### Promise Chain 기반 순차 실행 패턴

```typescript
private chargeIsLock: Promise<unknown> = Promise.resolve();

public async charge(userId: number, amount: number) {
  const process = async (promise: Promise<unknown>) => {
    await promise; // 이전 작업 완료 대기
    // 실제 충전 로직 실행
    // ...
  };

  this.chargeIsLock = process(this.chargeIsLock);
  return this.chargeIsLock as Promise<ReturnType<typeof process>>;
}
```

### 2. 동시성 제어 메커니즘

#### 2.1 Promise Chain의 동작 원리

- **초기 상태**: `chargeIsLock = Promise.resolve()` (즉시 완료되는 Promise)
- **첫 번째 요청**: `process(Promise.resolve())` → 즉시 실행
- **두 번째 요청**: `process(첫번째_요청의_Promise)` → 첫 번째 요청 완료 후 실행
- **세 번째 요청**: `process(두번째_요청의_Promise)` → 두 번째 요청 완료 후 실행

#### 2.2 순차 실행 보장

```typescript
const process = async (promise: Promise<unknown>) => {
  await promise; // 이전 작업이 완료될 때까지 대기
  // 이후 로직은 순차적으로 실행됨
};
```

### 3. 동시성 문제 해결 효과

#### 3.1 해결되는 문제들

1. **Race Condition 방지**: 여러 충전 요청이 동시에 들어와도 순차 처리
2. **데이터 일관성 보장**: 포인트 잔액의 정확성 유지
3. **트랜잭션 무결성**: 충전 이력과 포인트 잔액의 동기화

#### 3.2 예시 시나리오

```
사용자 A가 동시에 1000원, 2000원 충전 요청
- 요청 1: 1000원 충전 (즉시 실행)
- 요청 2: 2000원 충전 (요청 1 완료 후 실행)
- 결과: 총 3000원이 정확히 충전됨
```

### 4. 기술적 특징

#### 4.1 장점

- **단순한 구현**: 복잡한 락 메커니즘 없이 Promise만으로 구현
- **메모리 효율성**: 별도의 락 객체나 큐 관리 불필요
- **자동 정리**: Promise 체인이 자동으로 메모리에서 해제됨
- **확장성**: 추가적인 동시성 제어 로직 없이도 안전한 순차 실행

#### 4.2 제한사항

- **전역 순차화**: 모든 충전 요청이 순차 처리되어 성능 저하 가능
- **사용자별 분리 불가**: 다른 사용자의 충전도 순차 처리됨
- **use 메서드 미적용**: 포인트 사용에는 동시성 제어가 적용되지 않음

### 5. 개선 가능한 영역

#### 5.1 사용자별 동시성 제어

```typescript
// 개선 방안: 사용자별 락 관리
private userLocks: Map<number, Promise<unknown>> = new Map();

public async charge(userId: number, amount: number) {
  const userLock = this.userLocks.get(userId) || Promise.resolve();
  // 사용자별로 독립적인 순차 처리
}
```

#### 5.2 use 메서드 동시성 제어

```typescript
// 포인트 사용에도 동시성 제어 적용 필요
public async use(userId: number, amount: number) {
  // charge와 동일한 패턴 적용
}
```
