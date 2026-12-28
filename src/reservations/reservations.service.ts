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
        (item)=>item._id.toString() === ticketCategoryId,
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
        await this.eventModel.updateOne(
            {
                _id: eventId,
                'ticketCategories._id' : new Types.ObjectId(ticketCategoryId),
            },
            {
                $inc: {
                    'ticketCategories.$.stock': quantity,
                },
            },
        ).exec();
        throw error
    }
  }
}
