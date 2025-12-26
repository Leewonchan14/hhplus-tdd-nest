# API Specification

이 문서는 **콘서트 예약 시스템**의 주요 API 명세를 다룹니다.

## 1. 대기열 API (Queue)

### 대기열 토큰 발급

- **Endpoint**: `POST /api/v1/queue/token`
- **Request Header**:
  - `user-id`: `number` (임시 인증용)
- **Response**:
  - `token`: `string` (UUID 기반 토큰)
  - `status`: `WAITING | ACTIVE`
  - `position`: `number` (대기 순번, WAITING 일 경우)

## 2. 콘서트 API (Concert)

### 예약 가능 날짜 조회

- **Endpoint**: `GET /api/v1/concerts/{concertId}/options`
- **Response**: `Array<ConcertOption>`
  - `id`: `number`
  - `startAt`: `datetime`

### 해당 날짜의 예약 가능 좌석 조회

- **Endpoint**: `GET /api/v1/concerts/options/{optionId}/seats`
- **Response**: `Array<Seat>`
  - `id`: `number`
  - `seatNo`: `number`
  - `price`: `number`
  - `status`: `string`

## 3. 예약 API (Reservation)

### 좌석 예약 요청 (임시 선점)

- **Endpoint**: `POST /api/v1/reservations`
- **Request Header**:
  - `queue-token`: `string`
- **Body**:
  - `seatId`: `number`
- **Response**:
  - `reservationId`: `number`
  - `status`: `string`
  - `expiredAt`: `datetime` (임시 선점 만료 시간, 5분 내 결제 필요)

## 4. 결제 API (Payment)

### 결제 처리

- **Endpoint**: `POST /api/v1/payments`
- **Request Header**:
  - `queue-token`: `string`
- **Body**:
  - `reservationId`: `number`
- **Response**:
  - `paymentId`: `number`
  - `status`: `string`
  - `paidAt`: `datetime`

## 5. 사용자/포인트 API (User/Point)

### 포인트 조회

- **Endpoint**: `GET /api/v1/users/balance`
- **Request Header**:
  - `user-id`: `number`
- **Response**:
  - `balance`: `number`

### 포인트 충전

- **Endpoint**: `PATCH /api/v1/users/balance/charge`
- **Body**:
  - `amount`: `number`
- **Response**:
  - `newBalance`: `number`
