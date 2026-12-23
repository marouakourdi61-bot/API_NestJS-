import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";


@Schema({ _id: false })
export class TicketCategory {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, min: 0.01 })
    price: number;

    @Prop({ required: true, min: 1 })
    capacity: number;

    @Prop({
        required: true, min: 0,
        validate: {
            validator: function (
                this: TicketCategory,
                value: number,
            ) {
                return value <= this.capacity;
            },
            message: 'Le stock disponible ne peut pas dépasser la capacité.',
        }
    })
    availableStock: number;
}

export const TicketCategorySchema = SchemaFactory.createForClass(TicketCategory);

@Schema()
export class Event {
    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    date: Date;

    @Prop({ required: true })
    venue: string;

    @Prop({ type: [TicketCategorySchema], required: true })
    ticketCategories: TicketCategory[];
}

export const EventSchema = SchemaFactory.createForClass(Event); 