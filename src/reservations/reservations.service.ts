import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Reservation,
  ReservationStatus,
} from './schemas/reservation.schema.js';
import { Event } from '../events/schemas/event.schema.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<Reservation>,

    @InjectModel(Event.name)
    private readonly eventModel: Model<Event>,
  ) {}

  async create(createReservationDto: CreateReservationDto) {
    const { eventId, ticketCategoryId, quantity } = createReservationDto;
    const event = await this.eventModel.findById(eventId).exec();

    if (!event) {
      throw new NotFoundException('Event not found');
    }
    const category = event.ticketCategories.find(
      (item) => item._id.toString() === ticketCategoryId,
    );
    if (!category) {
      throw new NotFoundException('Ticket category not found');
    }
    if (category.stock < quantity) {
      throw new BadRequestException('Not enough tickets available');
    }
    const updatedEvent = await this.eventModel
      .findOneAndUpdate(
        {
          _id: eventId,
          ticketCategories: {
            $elemMatch: {
              _id: new Types.ObjectId(ticketCategoryId),
              stock: { $gte: quantity },
            },
          },
        },
        {
          $inc: {
            'ticketCategories.$.stock': -quantity,
          },
        },
        {
          new: true,
        },
      )
      .exec();
    if (!updatedEvent) {
      throw new BadRequestException('Not enough tickets available');
    }
    const reservation = new this.reservationModel({
      event: eventId,
      ticketCategoryId,
      quantity,
      status: ReservationStatus.CONFIRMED,
    });
    try {
      return await reservation.save();
    } catch (error) {
      await this.eventModel
        .updateOne(
          {
            _id: eventId,
            'ticketCategories._id': new Types.ObjectId(ticketCategoryId),
          },
          {
            $inc: {
              'ticketCategories.$.stock': quantity,
            },
          },
        )
        .exec();
      throw error;
    }
  }
  async cancel(id: string) {
    const reservation = await this.reservationModel
      .findOneAndUpdate(
        {
          _id: id,
          status: ReservationStatus.CONFIRMED,
        },
        {
          $set: {
            status: ReservationStatus.CANCELLED,
          },
        },
        {
          new: true,
        },
      )
      .exec();

    if (!reservation) {
      const existingReservation = await this.reservationModel
        .findById(id)
        .exec();

      if (!existingReservation) {
        throw new NotFoundException('Reservation not found');
      }
      throw new BadRequestException('Reservation already cancelled');
    }
    const stockRestored = await this.eventModel
      .updateOne(
        {
          _id: reservation.event,
          'ticketCategories._id': reservation.ticketCategoryId,
        },
        {
          $inc: {
            'ticketCategories.$.stock': reservation.quantity,
          },
        },
      )
      .exec();
    if (stockRestored.matchedCount === 0) {
      await this.reservationModel
        .updateOne(
          {
            _id: reservation._id,
            status: ReservationStatus.CANCELLED,
          },
          {
            $set: {
              status: ReservationStatus.CONFIRMED,
            },
          },
        )
        .exec();
      throw new NotFoundException('Event or ticket category not found');
    }
    return reservation;
  }
}
