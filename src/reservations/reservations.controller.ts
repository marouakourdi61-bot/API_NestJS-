import { Controller, Get, Post, Body, Query, Param, Patch } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';

@Controller('reservations')
export class ReservationsController {
    constructor(private readonly reservationsService: ReservationsService) { }

    @Get()
    findAll(
        @Query('status') status?: string,
        @Query('eventId') eventId?: string,
    ) {
        return this.reservationsService.findAll(status, eventId);
    }

    @Get(':id')
    findOne(@Param('id', ParseObjectIdPipe) id: string) {
        return this.reservationsService.findOne(id);
    }

    @Post()
    create(@Body() createReservationDto: CreateReservationDto) {
        return this.reservationsService.create(createReservationDto);
    }

    @Patch(':id/cancel')
    cancel(@Param('id', ParseObjectIdPipe) id: string) {
        return this.reservationsService.cancel(id);
    }
}