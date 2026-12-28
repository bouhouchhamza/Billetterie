import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';
import { Event, EventSchema } from './schemas/event.schema.js';
import { IsStockValid } from './dto/validators/is-stock-valid.validator.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Event.name,
        schema: EventSchema,
      },
    ]),
  ],
  controllers: [EventsController],
  providers: [EventsService, IsStockValid],
})
export class EventsModule {}
