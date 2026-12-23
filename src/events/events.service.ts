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



    findAll(category?: string, search?: string, startDate?: string, endDate?: string, page?: string, limit?: string) {
        const filter: any = {};
        const currentPage = Number(page) || 1;
        const itemsPerPage = Number(limit) || 10;

        const skip = (currentPage - 1) * itemsPerPage;


        if (category) {
            filter['ticketCategories.name'] = category;
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ]
        }

        if (startDate || endDate) {
            filter.date = {};

            if (startDate) {
                filter.date.$gte = new Date(startDate);
            }

            if (endDate) {
                filter.date.$lte = new Date(endDate);
            }
        }
        return this.eventModel
            .find(filter)
            .skip(skip)
            .limit(itemsPerPage)
            .exec();
    }

    async findOne(id: string) {
        const event = await this.eventModel.findById(id).exec();

        if (!event) {
            throw new NotFoundException('Événement introuvable.');
        }

        return event;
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