import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ConcertService } from './concert.service';
import { ConcertOption, Seat } from './concert.entity';

@Controller('api/v1/concerts')
export class ConcertController {
  constructor(private readonly concertService: ConcertService) {}

  @Get(':concertId/options')
  async getOptions(
    @Param('concertId', ParseIntPipe) concertId: number,
  ): Promise<ConcertOption[]> {
    return this.concertService.getAvailableOptions(concertId);
  }

  @Get('options/:optionId/seats')
  async getSeats(
    @Param('optionId', ParseIntPipe) optionId: number,
  ): Promise<Seat[]> {
    return this.concertService.getAvailableSeats(optionId);
  }
}
