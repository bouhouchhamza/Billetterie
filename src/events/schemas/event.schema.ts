import { Type } from '@nestjs/common';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { timeStamp } from 'console';
import { Types, HydratedDocument } from 'mongoose';

@Schema()
export class TicketCategory {
  @Prop({ required: true })
  _id!: Types.ObjectId;
  @Prop({ required: true, trim: true })
  name!: string;
  @Prop({ required: true, min: 0 })
  price!: number;
  @Prop({ required: true, min: 1 })
  capacity!: number;
  @Prop({ required: true, min: 0 })
  stock!: number;
}
export const TicketCategorySchema =
  SchemaFactory.createForClass(TicketCategory);

export type EventDocument = HydratedDocument<Event>;

@Schema({ timestamps: true })
export class Event {
  @Prop({ required: true, trim: true })
  title!: string;
  @Prop({ required: true, trim: true })
  description!: string;
  @Prop({ required: true })
  date!: Date;
  @Prop({ required: true, trim: true })
  location!: string;

  @Prop({
    type: [TicketCategorySchema],
    required: true,
    default: [],
  })
  ticketCategories: TicketCategory[];
}

export const EventSchema = SchemaFactory.createForClass(Event);
