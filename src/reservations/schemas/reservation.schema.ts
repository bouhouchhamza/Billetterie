import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Event } from '../../events/schemas/event.schema.js';

export type ReservationDocument = HydratedDocument<Reservation>;

export enum ReservationStatus {
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Reservation {
  @Prop({
    type: Types.ObjectId,
    ref: Event.name,
    required: true,
  })
  event!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    required: true,
  })
  ticketCategoryId!: Types.ObjectId;

  @Prop({
    required: true,
    min: 1,
  })
  quantity!: number;

  @Prop({
    type: String,
    enum: ReservationStatus,
    default: ReservationStatus.CONFIRMED,
  })
  status!: ReservationStatus;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
