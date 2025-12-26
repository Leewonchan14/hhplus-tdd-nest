import { Module } from '@nestjs/common';
import { ConcertController } from './concert.controller';
import { ConcertService } from './concert.service';
import { IConcertRepository } from './concert.repository';

@Module({
  controllers: [ConcertController],
  providers: [
    ConcertService,
    // Note: In a real app, you'd provide a concrete repository implementation here.
    // { provide: IConcertRepository, useClass: ConcertRepositoryImpl },
  ],
  exports: [ConcertService, IConcertRepository],
})
export class ConcertModule {}
