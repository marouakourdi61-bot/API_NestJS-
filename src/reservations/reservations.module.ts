import { Module } from '@nestjs/common';
import { ReservationsController } from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Reservation, ReservationSchema } from './schemas/reservation.schema.js';
import { Event, EventSchema } from '../events/schemas/event.schema.js';


@Module({
    imports: [
        MongooseModule.forFeature([
            {
                name: Reservation.name,
                schema: ReservationSchema,
            },
            {
                name: Event.name,
                schema: EventSchema,
            },
        ]),
    ],
    controllers: [ReservationsController],
    providers: [ReservationsService],
})
export class ReservationsModule { }