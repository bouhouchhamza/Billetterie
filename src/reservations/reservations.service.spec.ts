
import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Model } from 'mongoose';

import { ReservationsService } from './reservations.service.js';
import {
  Reservation,
  ReservationStatus,
} from './schemas/reservation.schema.js';
import { Event } from '../events/schemas/event.schema.js';

describe('ReservationsService', () => {
  let service: ReservationsService;

  const reservationFindByIdMock = jest.fn();
  const reservationFindOneAndUpdateMock = jest.fn();
  const reservationUpdateOneMock = jest.fn();

  const eventFindByIdMock = jest.fn();
  const eventFindOneAndUpdateMock = jest.fn();
  const eventUpdateOneMock = jest.fn();

  const saveMock = jest.fn();

  const reservationModelMock = jest.fn().mockImplementation(() => ({
    save: saveMock,
  }));

  Object.assign(reservationModelMock, {
    findById: reservationFindByIdMock,
    findOneAndUpdate: reservationFindOneAndUpdateMock,
    updateOne: reservationUpdateOneMock,
  });

  const eventModelMock = {
    findById: eventFindByIdMock,
    findOneAndUpdate: eventFindOneAndUpdateMock,
    updateOne: eventUpdateOneMock,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new ReservationsService(
      reservationModelMock as unknown as Model<Reservation>,
      eventModelMock as unknown as Model<Event>,
    );
  });

  describe('create', () => {
    it('should create a reservation and decrease ticket stock', async () => {
      const eventId = '650000000000000000000001';
      const ticketCategoryId = '650000000000000000000002';

      const event = {
        ticketCategories: [
          {
            _id: { toString: () => ticketCategoryId },
            stock: 10,
          },
        ],
      };

      const reservation = {
        _id: 'reservation123',
        event: eventId,
        ticketCategoryId,
        quantity: 2,
        status: ReservationStatus.CONFIRMED,
      };

      eventFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(event),
      });

      eventFindOneAndUpdateMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(event),
      });

      saveMock.mockResolvedValue(reservation);

      const result = await service.create({
        eventId,
        ticketCategoryId,
        quantity: 2,
      });

      expect(eventFindByIdMock).toHaveBeenCalledWith(eventId);

      expect(eventFindOneAndUpdateMock).toHaveBeenCalledWith(
        {
          _id: eventId,
          ticketCategories: {
            $elemMatch: {
              _id: expect.any(Object),
              stock: { $gte: 2 },
            },
          },
        },
        {
          $inc: {
            'ticketCategories.$.stock': -2,
          },
        },
        { new: true },
      );

      expect(reservationModelMock).toHaveBeenCalledWith({
        event: eventId,
        ticketCategoryId,
        quantity: 2,
        status: ReservationStatus.CONFIRMED,
      });

      expect(saveMock).toHaveBeenCalled();
      expect(result).toEqual(reservation);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      eventFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.create({
          eventId: '650000000000000000000001',
          ticketCategoryId: '650000000000000000000002',
          quantity: 2,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(eventFindOneAndUpdateMock).not.toHaveBeenCalled();
      expect(saveMock).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when ticket category does not exist', async () => {
      eventFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          ticketCategories: [],
        }),
      });

      await expect(
        service.create({
          eventId: '650000000000000000000001',
          ticketCategoryId: '650000000000000000000002',
          quantity: 2,
        }),
      ).rejects.toThrow(NotFoundException);

      expect(eventFindOneAndUpdateMock).not.toHaveBeenCalled();
      expect(saveMock).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when stock is insufficient', async () => {
      const ticketCategoryId = '650000000000000000000002';

      eventFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          ticketCategories: [
            {
              _id: { toString: () => ticketCategoryId },
              stock: 1,
            },
          ],
        }),
      });

      await expect(
        service.create({
          eventId: '650000000000000000000001',
          ticketCategoryId,
          quantity: 2,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(eventFindOneAndUpdateMock).not.toHaveBeenCalled();
      expect(saveMock).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when atomic stock update fails', async () => {
      const ticketCategoryId = '650000000000000000000002';

      eventFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          ticketCategories: [
            {
              _id: { toString: () => ticketCategoryId },
              stock: 5,
            },
          ],
        }),
      });

      eventFindOneAndUpdateMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.create({
          eventId: '650000000000000000000001',
          ticketCategoryId,
          quantity: 2,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(saveMock).not.toHaveBeenCalled();
    });

    it('should restore stock when reservation save fails', async () => {
      const eventId = '650000000000000000000001';
      const ticketCategoryId = '650000000000000000000002';
      const saveError = new Error('Database save failed');

      eventFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          ticketCategories: [
            {
              _id: { toString: () => ticketCategoryId },
              stock: 5,
            },
          ],
        }),
      });

      eventFindOneAndUpdateMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({}),
      });

      saveMock.mockRejectedValue(saveError);

      eventUpdateOneMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
      });

      await expect(
        service.create({
          eventId,
          ticketCategoryId,
          quantity: 2,
        }),
      ).rejects.toThrow('Database save failed');

      expect(eventUpdateOneMock).toHaveBeenCalledWith(
        {
          _id: eventId,
          'ticketCategories._id': expect.any(Object),
        },
        {
          $inc: {
            'ticketCategories.$.stock': 2,
          },
        },
      );
    });
  });

  describe('cancel', () => {
    it('should cancel a reservation and restore ticket stock', async () => {
      const reservationId = '650000000000000000000003';
      const eventId = '650000000000000000000001';
      const ticketCategoryId = '650000000000000000000002';

      const reservation = {
        _id: reservationId,
        event: eventId,
        ticketCategoryId,
        quantity: 2,
        status: ReservationStatus.CANCELLED,
      };

      reservationFindOneAndUpdateMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(reservation),
      });

      eventUpdateOneMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ matchedCount: 1 }),
      });

      const result = await service.cancel(reservationId);

      expect(reservationFindOneAndUpdateMock).toHaveBeenCalledWith(
        {
          _id: reservationId,
          status: ReservationStatus.CONFIRMED,
        },
        {
          $set: {
            status: ReservationStatus.CANCELLED,
          },
        },
        { new: true },
      );

      expect(eventUpdateOneMock).toHaveBeenCalledWith(
        {
          _id: eventId,
          'ticketCategories._id': ticketCategoryId,
        },
        {
          $inc: {
            'ticketCategories.$.stock': 2,
          },
        },
      );

      expect(result).toEqual(reservation);
    });

    it('should throw NotFoundException when reservation does not exist', async () => {
      reservationFindOneAndUpdateMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      reservationFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(
        service.cancel('650000000000000000000003'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when reservation is already cancelled', async () => {
      reservationFindOneAndUpdateMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      reservationFindByIdMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          status: ReservationStatus.CANCELLED,
        }),
      });

      await expect(
        service.cancel('650000000000000000000003'),
      ).rejects.toThrow(BadRequestException);

      expect(eventUpdateOneMock).not.toHaveBeenCalled();
    });

    it('should restore reservation status when stock restoration fails', async () => {
      const reservationId = '650000000000000000000003';

      const reservation = {
        _id: reservationId,
        event: '650000000000000000000001',
        ticketCategoryId: '650000000000000000000002',
        quantity: 2,
        status: ReservationStatus.CANCELLED,
      };

      reservationFindOneAndUpdateMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue(reservation),
      });

      eventUpdateOneMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ matchedCount: 0 }),
      });

      reservationUpdateOneMock.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
      });

      await expect(
        service.cancel(reservationId),
      ).rejects.toThrow(NotFoundException);

      expect(reservationUpdateOneMock).toHaveBeenCalledWith(
        {
          _id: reservationId,
          status: ReservationStatus.CANCELLED,
        },
        {
          $set: {
            status: ReservationStatus.CONFIRMED,
          },
        },
      );
    });
  });
});
