import { jest } from '@jest/globals';

// Type de la session MongoDB simulée
export type MockSession = {
    withTransaction: jest.Mock<
        (callback: () => Promise<unknown>) => Promise<unknown>
    >;
    endSession: jest.Mock<() => Promise<undefined>>;
};

// Mock des requêtes Mongoose
export const createMockQuery: () => {
    skip: jest.Mock;
    limit: jest.Mock;
    populate: jest.Mock;
    session: jest.Mock;
    exec: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
} = () => ({
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    populate: jest.fn().mockReturnThis(),
    session: jest.fn().mockReturnThis(),
    exec: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
});

// Mock du modèle Event
export const createMockEventModel: () => {
    find: jest.Mock;
    findById: jest.Mock;
    findByIdAndUpdate: jest.Mock;
    findByIdAndDelete: jest.Mock;
    findOneAndUpdate: jest.Mock;
    create: jest.Mock<(data: unknown) => Promise<unknown>>;
    db: {
        startSession: jest.Mock<() => Promise<MockSession>>;
    };
} = () => ({
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    findOneAndUpdate: jest.fn(),
    create: jest.fn<(data: unknown) => Promise<unknown>>(),
    db: {
        startSession: jest.fn<() => Promise<MockSession>>(),
    },
});

// Mock du modèle Reservation
export const createMockReservationModel: () => {
    find: jest.Mock;
    findById: jest.Mock;
    findOneAndUpdate: jest.Mock;
    create: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
} = () => ({
    find: jest.fn(),
    findById: jest.fn(),
    findOneAndUpdate: jest.fn(),
    create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
});

// Factory pour créer une session MongoDB simulée
export const createMockSession: () => MockSession = () => ({
    withTransaction: jest.fn(
        async (callback: () => Promise<unknown>) => callback(),
    ),
    endSession: jest.fn(async () => undefined),
});
