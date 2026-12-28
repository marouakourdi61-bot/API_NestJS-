import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { EventsService } from './events.service.js';
import { Event } from './schemas/event.schema.js';
import {
    createMockEventModel,
    createMockQuery,
} from '../../test/mocks/mongoose-mocks.js';
import { CreateEventDto } from './dto/create-event.dto.js';

describe('EventsService', () => {
    let service: EventsService;
    let mockEventModel: ReturnType<typeof createMockEventModel>;

    beforeEach(async () => {
        mockEventModel = createMockEventModel();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EventsService,
                {
                    provide: getModelToken(Event.name),
                    useValue: mockEventModel,
                },
            ],
        }).compile();

        service = module.get<EventsService>(EventsService);
    });

    describe('create', () => {
        it('devrait créer un événement', async () => {
            const createEventDto: CreateEventDto = {
                title: 'Concert 2027',
                description: 'Un grand concert',
                date: '2027-06-15T20:00:00.000Z',
                venue: 'Casablanca',
                ticketCategories: [
                    {
                        name: 'VIP',
                        price: 500,
                        capacity: 100,
                        availableStock: 100,
                    },
                ],
            };

            const createdEvent = {
                _id: 'event123',
                ...createEventDto,
            };

            mockEventModel.create.mockResolvedValue(createdEvent);

            const result = await service.create(createEventDto);

            expect(mockEventModel.create).toHaveBeenCalledWith(createEventDto);
            expect(result).toEqual(createdEvent);
        });


    });

    describe('findAll', () => {
        it('devrait filtrer les événements et appliquer la pagination', async () => {
            const mockQuery = createMockQuery();

            const events = [
                {
                    _id: 'event123',
                    title: 'Concert 2027',
                    ticketCategories: [
                        {
                            name: 'VIP',
                            price: 500,
                            capacity: 100,
                            availableStock: 100,
                        },
                    ],
                },
            ];

            mockEventModel.find.mockReturnValue(mockQuery);
            mockQuery.exec.mockResolvedValue(events);

            const result = await service.findAll(
                'VIP',
                'Concert',
                undefined,
                undefined,
                '2',
                '5',
            );

            expect(mockEventModel.find).toHaveBeenCalledWith({
                'ticketCategories.name': 'VIP',
                $or: [
                    { title: { $regex: 'Concert', $options: 'i' } },
                    { description: { $regex: 'Concert', $options: 'i' } },
                ],
            });

            expect(mockQuery.skip).toHaveBeenCalledWith(5);
            expect(mockQuery.limit).toHaveBeenCalledWith(5);
            expect(result).toEqual(events);
        });
    });

    describe('findOne', () => {
        it('devrait retourner une erreur si événement introuvable', async () => {
            const mockQuery = createMockQuery();

            mockEventModel.findById.mockReturnValue(mockQuery);
            mockQuery.exec.mockResolvedValue(null);

            await expect(service.findOne('event123')).rejects.toThrow(
                'Événement introuvable.',
            );

            expect(mockEventModel.findById).toHaveBeenCalledWith('event123');
        });
    });
});
