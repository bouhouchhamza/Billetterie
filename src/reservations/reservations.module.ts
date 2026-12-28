import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReservationsController } from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';
// import {  } from './reservations/reservations.module.js';
import {
  Reservation,
  ReservationSchema,
} from './schemas/reservation.schema.js';
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Reservation.name,
        schema: ReservationSchema,
      },
    ]),
  ],

  controllers: [ReservationsController],
  providers: [ReservationsService],
})
export class ReservationsModule {}
