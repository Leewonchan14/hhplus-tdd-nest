# ERD (Entity Relationship Diagram)

이 문서는 **콘서트 예약 시스템**의 데이터베이스 설계를 설명합니다. Mermaid 문법을 사용하여 엔티티 간의 관계를 정의했습니다.

## 1. 다이어그램

```mermaid
erDiagram
    USER ||--o{ RESERVATION : "makes"
    USER ||--o{ POINT_HISTORY : "has"
    USER ||--o{ QUEUE_TOKEN : "owns"

    CONCERT ||--|{ CONCERT_OPTION : "has"
    CONCERT_OPTION ||--|{ SEAT : "contains"

    RESERVATION ||--|| SEAT : "reserves"
    RESERVATION ||--|| PAYMENT : "is_paid_by"

    USER {
        bigint id PK
        string name
        int balance
        datetime created_at
    }

    POINT_HISTORY {
        bigint id PK
        bigint user_id FK
        int amount
        string type "CHARGE | USE"
        datetime created_at
    }

    QUEUE_TOKEN {
        bigint id PK
        bigint user_id FK
        string token
        string status "WAITING | ACTIVE | EXPIRED"
        datetime expired_at
        datetime created_at
    }

    CONCERT {
        bigint id PK
        string title
        string description
        datetime created_at
    }

    CONCERT_OPTION {
        bigint id PK
        bigint concert_id FK
        datetime start_at
        int max_seats
        datetime created_at
    }

    SEAT {
        bigint id PK
        bigint option_id FK
        int seat_no
        int price
        string status "AVAILABLE | HELD | RESERVED"
        datetime created_at
    }

    RESERVATION {
        bigint id PK
        bigint user_id FK
        bigint seat_id FK
        string status "PENDING | CONFIRMED | CANCELLED"
        datetime reserved_at
    }

    PAYMENT {
        bigint id PK
        bigint reservation_id FK
        int amount
        string status "SUCCESS | FAILED"
        datetime paid_at
    }
```

## 2. 주요 엔티티 설명

- **USER**: 사용자 정보 및 잔액(balance) 관리.
- **QUEUE_TOKEN**: 대기열 관리를 위한 토큰. 상태(Waiting/Active)와 만료 시간을 가집니다.
- **CONCERT**: 콘서트 기본 정보.
- **CONCERT_OPTION**: 콘서트 날짜/시간별 옵션.
- **SEAT**: 특정 옵션에 속한 좌석. 상태(Available/Held/Reserved)를 통해 동시성 제어.
- **RESERVATION**: 사용자가 좌석을 선점하거나 예약을 확정한 상태.
- **PAYMENT**: 예약에 대한 결제 내역.
