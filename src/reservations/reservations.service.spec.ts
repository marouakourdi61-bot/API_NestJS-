
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ReservationsService } from './reservations.service.js';
import { Reservation } from './schemas/reservation.schema.js';
import { Event } from '../events/schemas/event.schema.js';
import {
    createMockEventModel,
    createMockReservationModel,
    createMockQuery,
    createMockSession,
} from '../../test/mocks/mongoose-mocks.js';

describe('ReservationsService', () => {
    let service: ReservationsService;
    let mockEventModel: ReturnType<typeof createMockEventModel>;
    let mockReservationModel: ReturnType<typeof createMockReservationModel>;

    beforeEach(async () => {
        mockEventModel = createMockEventModel();
        mockReservationModel = createMockReservationModel();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ReservationsService,
                {
                    provide: getModelToken(Reservation.name),
                    useValue: mockReservationModel,
                },
                {
                    provide: getModelToken(Event.name),
                    useValue: mockEventModel,
                },
            ],
        }).compile();

        service = module.get<ReservationsService>(ReservationsService);
    });

    describe('create', () => {
        it('devrait créer une réservation valide', async () => {
            // Données de la réservation
            const createReservationDto = {
                eventId: 'event123',
                category: 'VIP',
                quantity: 2,
            };

            // Événement avant la réservation
            const event = {
                _id: 'event123',
                ticketCategories: [
                    {
                        name: 'VIP',
                        price: 500,
                        capacity: 100,
                        availableStock: 10,
                    },
                ],
            };

            // Événement après la réservation
            const updatedEvent = {
                ...event,
                ticketCategories: [
                    {
                        ...event.ticketCategories[0],
                        availableStock: 8,
                    },
                ],
            };

            // Réservation créée
            const createdReservation = {
                _id: 'reservation123',
                ...createReservationDto,
                status: 'confirmed',
            };

            // Création des mocks
            const findEventQuery = createMockQuery();
            const updateEventQuery = createMockQuery();
            const mockSession = createMockSession();

            // Simulation de la session MongoDB
            mockEventModel.db.startSession.mockResolvedValue(mockSession);

            // Simulation de la récupération de l'événement
            mockEventModel.findById.mockReturnValue(findEventQuery);
            findEventQuery.exec.mockResolvedValue(event);

            // Simulation de la mise à jour du stock
            mockEventModel.findOneAndUpdate.mockReturnValue(updateEventQuery);
            updateEventQuery.exec.mockResolvedValue(updatedEvent);

            // Simulation de la création de la réservation
            mockReservationModel.create.mockResolvedValue([
                createdReservation,
            ]);

            // Exécution de la méthode à tester
            const result = await service.create(createReservationDto);

            // Vérification de la récupération de l'événement
            expect(mockEventModel.findById).toHaveBeenCalledWith('event123');

            // Vérification de la diminution du stock
            expect(mockEventModel.findOneAndUpdate).toHaveBeenCalledWith(
                {
                    _id: 'event123',
                    ticketCategories: {
                        $elemMatch: {
                            name: 'VIP',
                            availableStock: {
                                $gte: 2,
                            },
                        },
                    },
                },
                {
                    $inc: {
                        'ticketCategories.$.availableStock': -2,
                    },
                },
                {
                    new: true,
                    session: mockSession,
                },
            );

            // Vérification de la création de la réservation
            expect(mockReservationModel.create).toHaveBeenCalledWith(
                [
                    {
                        eventId: 'event123',
                        category: 'VIP',
                        quantity: 2,
                    },
                ],
                { session: mockSession },
            );

            // Vérification du résultat
            expect(result).toEqual(createdReservation);

            // Vérification de la fermeture de la session
            expect(mockSession.endSession).toHaveBeenCalled();
        });
    });


    it('devrait décrémenter le stock après une réservation', async () => {
        const createReservationDto = {
            eventId: 'event123',
            category: 'VIP',
            quantity: 2,
        };

        const event = {
            _id: 'event123',
            ticketCategories: [
                {
                    name: 'VIP',
                    price: 500,
                    capacity: 100,
                    availableStock: 10,
                },
            ],
        };

        const updatedEvent = {
            ...event,
            ticketCategories: [
                {
                    ...event.ticketCategories[0],
                    availableStock: 8,
                },
            ],
        };

        const findEventQuery = createMockQuery();
        const updateEventQuery = createMockQuery();
        const mockSession = createMockSession();

        mockEventModel.db.startSession.mockResolvedValue(mockSession);

        mockEventModel.findById.mockReturnValue(findEventQuery);
        findEventQuery.exec.mockResolvedValue(event);

        mockEventModel.findOneAndUpdate.mockReturnValue(updateEventQuery);
        updateEventQuery.exec.mockResolvedValue(updatedEvent);

        mockReservationModel.create.mockResolvedValue([
            {
                _id: 'reservation123',
                ...createReservationDto,
                status: 'confirmed',
            },
        ]);

        await service.create(createReservationDto);

        expect(mockEventModel.findOneAndUpdate).toHaveBeenCalledWith(
            {
                _id: 'event123',
                ticketCategories: {
                    $elemMatch: {
                        name: 'VIP',
                        availableStock: {
                            $gte: 2,
                        },
                    },
                },
            },
            {
                $inc: {
                    'ticketCategories.$.availableStock': -2,
                },
            },
            {
                new: true,
                session: mockSession,
            },
        );
    });


    it('devrait refuser une réservation si le stock est insuffisant', async () => {
        const createReservationDto = {
            eventId: 'event123',
            category: 'VIP',
            quantity: 2,
        };

        const event = {
            _id: 'event123',
            ticketCategories: [
                {
                    name: 'VIP',
                    price: 500,
                    capacity: 100,
                    availableStock: 1,
                },
            ],
        };

        const findEventQuery = createMockQuery();
        const mockSession = createMockSession();

        mockEventModel.db.startSession.mockResolvedValue(mockSession);

        mockEventModel.findById.mockReturnValue(findEventQuery);
        findEventQuery.exec.mockResolvedValue(event);

        await expect(
            service.create(createReservationDto),
        ).rejects.toThrow(
            'Stock insuffisant pour cette catégorie',
        );

        // Vérifier que le stock n'a pas été mis à jour
        expect(mockEventModel.findOneAndUpdate).not.toHaveBeenCalled();

        // Vérifier qu'aucune réservation n'a été créée
        expect(mockReservationModel.create).not.toHaveBeenCalled();

        expect(mockSession.endSession).toHaveBeenCalled();
    });

});
