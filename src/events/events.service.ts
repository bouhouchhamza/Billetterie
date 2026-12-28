import { Injectable, NotFoundException , BadRequestException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter , Model } from 'mongoose';
import { Event } from './schemas/event.schema.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { GetEventsQueryDto } from './dto/get-events-query.dto.js';
import { start } from 'repl';


@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<Event>,
  ) {}

  async create(createEventDto: CreateEventDto) {
    const event = new this.eventModel(createEventDto);
    return event.save();
  }
  //   async findAll() {
  //     return this.eventModel.find().exec();
  //   }
  async findAll(query: GetEventsQueryDto) {
    const {
      category,
      search,
      startDate,
      endDate,
      page = 1,
      limit = 10,
    } = query;
    if(startDate && endDate && new Date(startDate) > new Date(endDate)){
        throw new BadRequestException(
            'startDate must be beffore or equal to endDate',
        );
    }
    const filter: QueryFilter<Event> = {};

    if (category) {
      filter['ticketCategories.name'] = category;
    }
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedSearch, 'i');

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
      ];
    }

    if(startDate || endDate){
        filter.date = {};

        if(startDate){
            filter.date.$gte = new Date(startDate);
        }
        if(endDate){
            filter.date.$lte = new Date(endDate)
        }
    }
    const skip = (page - 1) * limit;

    const [events, total] = await Promise.all([
      this.eventModel.find(filter).skip(skip).limit(limit).exec(),
      this.eventModel.countDocuments(filter).exec(),
    ]);
    return {
      data: events,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const event = await this.eventModel.findById(id).exec();

    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto) {
    const updateEvent = await this.eventModel
      .findByIdAndUpdate(id, updateEventDto, {
        new: true,
        runValidators: true,
      })
      .exec();
    if (!updateEvent) {
      throw new NotFoundException('Event not found');
    }
    return updateEvent;
  }
  async remove(id: string) {
    const deletedEvent = await this.eventModel.findByIdAndDelete(id).exec();

    if (!deletedEvent) {
      throw new NotFoundException('Event not found');
    }

    return {
      message: 'Event deleted successfully',
    };
  }
}
