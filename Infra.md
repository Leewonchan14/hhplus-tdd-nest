# Infra Architecture

이 문서는 시스템의 클라우드 인프라 구성 설계안을 설명합니다.

## 1. 서비스 구성도

```mermaid
graph TD
    User([User/Client]) --> CloudFront[AWS CloudFront]
    CloudFront --> ALB[AWS Application Load Balancer]

    subgraph "Public Subnet"
        ALB
    end

    subgraph "Private Subnet (Application)"
        API[NestJS API Server / ECS Fargate]
    end

    subgraph "Private Subnet (Data)"
        DB[(MySQL / AWS RDS)]
        Cache[(Redis / AWS ElastiCache)]
    end

    API --> DB
    API --> Cache
```

## 2. 주요 구성 요소 설명

### 1) 가용성 및 확장성

- **Application Load Balancer (ALB)**: 트래픽을 API 서버 인스턴스로 분산하며, HTTPS 종료 및 헬스 체크를 수행합니다.
- **ECS Fargate**: 서버리스 컨테이너 오케스트레이션을 사용하여 트래픽 부하에 따라 유연하게 스케일 아웃(Auto Scaling)을 수행합니다.

### 2) 데이터 저장소

- **MySQL (RDS)**: 트랜잭션 무결성이 중요한 예매, 결제, 사용자 잔액 정보를 멀티 AZ 구성을 통해 안정적으로 저장합니다.
- **Redis (ElastiCache)**:
  - **대기열 토큰**: 짧은 주기로 수많은 요청이 발생하는 대기열 상태 확인 및 토큰 관리를 인메모리에서 처리하여 DB 부하를 줄입니다.
  - **캐싱**: 콘서트 정보 등 자주 조회되지만 변경이 적은 데이터를 캐싱하여 응답 속도를 향상시킵니다.

### 3) 보안

- **Public/Private Subnet 분리**: DB와 API 서버를 외부 인터넷에서 직접 접근할 수 없는 Private Subnet에 배치하여 보안을 강화합니다.
- **Security Groups**: 각 레이어별(ALB -> API -> DB/Cache)로 필요한 포트만 허용하도록 화이트리스트 기반의 보안 그룹을 설정합니다.
