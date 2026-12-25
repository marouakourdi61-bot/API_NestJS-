import { Injectable, NotFoundException, BadRequestException, ConflictException, } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reservation } from './schemas/reservation.schema.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { Event } from '../events/schemas/event.schema.js';


@Injectable()
export class ReservationsService {
    constructor(
        @InjectModel(Reservation.name)
        private readonly reservationModel: Model<Reservation>,

        @InjectModel(Event.name)
        private readonly eventModel: Model<Event>,
    ) { }

    findAll(status?: string, eventId?: string) {
        const filter: any = {};
        if (status) {
            filter.status = status;
        }

        if (eventId) {
            filter.eventId = eventId;
        }

        return this.reservationModel.find(filter).populate('eventId').exec();
    }


    async findOne(id: string) {
        const reservation = await this.reservationModel
            .findById(id)
            .populate('eventId')
            .exec();

        if (!reservation) {
            throw new NotFoundException('Réservation introuvable');
        }
        return reservation;
    }


    async cancel(id: string) {
        const session = await this.eventModel.db.startSession();

        try {
            const cancelledReservation = await session.withTransaction(async () => {

                const reservation = await this.reservationModel
                    .findById(id)
                    .session(session)
                    .exec();

                if (!reservation) {
                    throw new NotFoundException('Reservation introuvable');
                }

                if (reservation.status === 'cancelled') {
                    throw new ConflictException('Cette réservation est déjà annulée')
                }

                const updatedReservation = await this.reservationModel.findOneAndUpdate(
                    {
                        _id: id,
                        status: 'confirmed',
                    },
                    {
                        $set: { status: 'cancelled' },
                    },
                    {
                        new: true,
                        session,
                    },
                ).exec();

                if (!updatedReservation) {
                    throw new ConflictException('Cette réservation est déjà annulée');
                }

                const updatedEvent = await this.eventModel.findOneAndUpdate(
                    {
                        _id: reservation.eventId,
                        ticketCategories: {
                            $elemMatch: {
                                name: reservation.category,
                            },
                        },
                    },
                    {
                        $inc: {
                            'ticketCategories.$.availableStock': reservation.quantity,
                        },
                    },
                    {
                        new: true,
                        session,
                    },
                ).exec();

                if (!updatedEvent) {
                    throw new NotFoundException(
                        'Événement ou catégorie de billet introuvable.',
                    );
                }
                return updatedReservation;
            });

            return cancelledReservation;
            
        } finally {
            await session.endSession();
        }
    }

    async create(createReservationDto: CreateReservationDto) {
        const session = await this.eventModel.db.startSession();

        try {
            const reservation = await session.withTransaction(async () => {

                const event = await this.eventModel
                    .findById(createReservationDto.eventId)
                    .session(session)
                    .exec();

                if (!event) {
                    throw new NotFoundException('Evenement introuvable');
                }

                const ticketCategory = event.ticketCategories.find(
                    (ticket) => ticket.name === createReservationDto.category,
                );

                if (!ticketCategory) {
                    throw new NotFoundException('Catégorie de billet introuvable')
                }

                if (ticketCategory.availableStock < createReservationDto.quantity) {
                    throw new BadRequestException('Stock insuffisant pour cette catégorie');
                }


                const updatedEvent = await this.eventModel.findOneAndUpdate(
                    {
                        _id: createReservationDto.eventId,
                        ticketCategories: {
                            $elemMatch: {
                                name: createReservationDto.category,
                                availableStock: {
                                    $gte: createReservationDto.quantity,
                                },
                            },
                        },
                    },
                    {
                        $inc: {
                            'ticketCategories.$.availableStock': -createReservationDto.quantity,
                        },
                    },
                    {
                        new: true,
                        session,
                    },
                ).exec();

                if (!updatedEvent) {
                    throw new BadRequestException('Stock insuffisant pour cette catégorie.');
                }
                const [newReservation] = await this.reservationModel.create(
                    [{
                        eventId: createReservationDto.eventId,
                        category: createReservationDto.category,
                        quantity: createReservationDto.quantity,
                    }],
                    { session },
                );

                return newReservation;
            });

            return reservation;

        } finally {
            await session.endSession();
        }
    }

}




