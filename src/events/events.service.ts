import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event } from './schemas/event.schema.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

@Injectable()
export class EventsService {
    constructor(
        @InjectModel(Event.name)
        private readonly eventModel: Model<Event>,
    ) { }



    findAll() {
        return this.eventModel.find().exec();
    }

    async create(createEventDto: CreateEventDto) {
        return this.eventModel.create(createEventDto);
    }

    async update(id: string, updateEventDto: UpdateEventDto) {
        const updatedEvent = await this.eventModel.findByIdAndUpdate(
            id,
            updateEventDto,
            {
                new: true,
                runValidators: true,
            },
        ).exec();

        if (!updatedEvent) {
            throw new NotFoundException('Événement introuvable.');
        }

        return updatedEvent;
    }

    async remove(id: string) {
        const deletedEvent = await this.eventModel.findByIdAndDelete(id).exec();

        if (!deletedEvent) {
            throw new NotFoundException('Événement introuvable.');
        }

        return deletedEvent;
    }
}