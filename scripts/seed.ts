import 'dotenv/config';
import mongoose, { Schema } from 'mongoose';

// Schéma des catégories de billets
const TicketCategorySchema = new Schema(
    {
        name: { type: String, required: true },
        price: { type: Number, required: true, min: 0.01 },
        capacity: { type: Number, required: true, min: 1 },
        availableStock: { type: Number, required: true, min: 0 },
    },
    { _id: false },
);

// Schéma des événements
const EventSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    venue: { type: String, required: true },
    ticketCategories: {
        type: [TicketCategorySchema],
        required: true,
    },
});

// Modèle Event
const EventModel =
    mongoose.models.Event ||
    mongoose.model('Event', EventSchema);

// Événements de démonstration
const events = [
    {
        title: 'Festival de Musique 2027',
        description: 'Un grand festival de musique avec plusieurs artistes.',
        date: new Date('2027-06-15T20:00:00.000Z'),
        venue: 'Casablanca',
        ticketCategories: [
            {
                name: 'VIP',
                price: 800,
                capacity: 100,
                availableStock: 100,
            },
            {
                name: 'Standard',
                price: 300,
                capacity: 500,
                availableStock: 500,
            },
        ],
    },
    {
        title: 'Conférence Tech 2027',
        description: 'Une conférence dédiée aux nouvelles technologies.',
        date: new Date('2027-07-20T09:00:00.000Z'),
        venue: 'Rabat',
        ticketCategories: [
            {
                name: 'Premium',
                price: 600,
                capacity: 80,
                availableStock: 80,
            },
            {
                name: 'Standard',
                price: 250,
                capacity: 200,
                availableStock: 200,
            },
        ],
    },
    {
        title: 'Spectacle de Théâtre 2027',
        description: 'Une soirée culturelle dédiée au théâtre.',
        date: new Date('2027-08-10T19:00:00.000Z'),
        venue: 'Marrakech',
        ticketCategories: [
            {
                name: 'VIP',
                price: 400,
                capacity: 50,
                availableStock: 50,
            },
            {
                name: 'Standard',
                price: 150,
                capacity: 150,
                availableStock: 150,
            },
        ],
    },
];

// Initialisation de la base de données
async function seed() {
    try {
        const MONGODB_URI = process.env.MONGODB_URI;

        if (!MONGODB_URI) {
            throw new Error('La variable MONGODB_URI est introuvable.');
        }

        await mongoose.connect(MONGODB_URI);

        console.log('Connexion à MongoDB réussie.');

        for (const event of events) {
            await EventModel.updateOne(
                {
                    title: event.title,
                    date: event.date,
                    venue: event.venue,
                },
                {
                    $set: event,
                },
                {
                    upsert: true,
                },
            );

            console.log(`Événement traité : ${event.title}`);
        }

        console.log('Initialisation des événements terminée.');
    } catch (error) {
        console.error('Erreur lors de l’initialisation :', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed();
