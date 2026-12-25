
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ReservationDocument = HydratedDocument<Reservation>;

@Schema()
export class Reservation {
    @Prop({
        type: Types.ObjectId,
        ref: 'Event',
        required: true,
    })
    eventId: Types.ObjectId;

    @Prop({ required: true })
    category: string;

    @Prop({
        required: true,
        min: 1,
    })
    quantity: number;

    @Prop({
        required: true,
        enum: ['confirmed', 'cancelled'],
        default: 'confirmed',
    })
    status: string;

    @Prop({ default: Date.now })
    createdAt: Date;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
