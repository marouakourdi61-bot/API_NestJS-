import {
  Test,
  TestingModule,
} from '@nestjs/testing';

import {
  INestApplication,
  ValidationPipe,
  BadRequestException,
} from '@nestjs/common';

import request from 'supertest';
import { App } from 'supertest/types.js';

import { AppModule } from '../src/app.module.js';
import { LoggingInterceptor } from '../src/common/interceptors/logging.interceptor.js';

describe('EventsController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();

    // Activation
    app.useGlobalInterceptors(new LoggingInterceptor());

    // Activation 
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: (errors) => {
          return new BadRequestException({
            statusCode: 400,
            message: 'Erreur de validation',
            errors: errors.map((error) => ({
              champ: error.property,
              messages: Object.values(error.constraints ?? {}),
            })),
          });
        },
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('devrait retourner 200 pour GET /events', async () => {
    await request(app.getHttpServer())
      .get('/events')
      .expect(200);
  });

  it('devrait créer un événement avec des données valides', async () => {
    const createEventDto = {
      title: 'Concert Test 2027',
      description: 'Un concert pour tester l API',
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

    const response = await request(app.getHttpServer())
      .post('/events')
      .send(createEventDto)
      .expect(201);

    expect(response.body.title).toBe(createEventDto.title);
    expect(response.body.description).toBe(createEventDto.description);
    expect(response.body.venue).toBe(createEventDto.venue);
    expect(response.body.ticketCategories).toHaveLength(1);
    expect(response.body.ticketCategories[0].name).toBe('VIP');
  });

  it('devrait retourner 400 avec des données invalides', async () => {
    const invalidEventDto = {
      title: '',
      description: 'Un événement de test',
      date: 'date-invalide',
      venue: 'Casablanca',
      ticketCategories: [],
    };

    const response = await request(app.getHttpServer())
      .post('/events')
      .send(invalidEventDto)
      .expect(400);

    expect(response.body.message).toBe('Erreur de validation');
    expect(response.body.errors).toBeDefined();
    expect(response.body.errors.length).toBeGreaterThan(0);
  });

  it('devrait retourner 400 avec un identifiant invalide', async () => {
    await request(app.getHttpServer())
      .get('/events/123abc')
      .expect(400);
  });


  it('devrait retourner 404 si l’événement n’existe pas', async () => {
    await request(app.getHttpServer())
      .get('/events/507f1f77bcf86cd799439011')
      .expect(404);
  });

});