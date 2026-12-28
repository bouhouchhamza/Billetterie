import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { Model } from 'mongoose';

import { EventsService } from './events.service.js';
import { Event } from './schemas/event.schema.js';

describe('EventsService', () => {
  let service: EventsService;

  const saveMock = jest.fn();
  const findByIdMock = jest.fn();
  const findByIdAndUpdateMock = jest.fn();
  const findByIdAndDeleteMock = jest.fn();
  const findMock = jest.fn();
  const countDocumentsMock = jest.fn();
  const eventModelMock = jest.fn().mockImplementation(() => ({
    save: saveMock,
  }));

  Object.assign(eventModelMock, {
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
    findByIdAndDelete: findByIdAndDeleteMock,
    find: findMock,
    countDocuments: countDocumentsMock,
  });

  beforeEach(() => {
    jest.clearAllMocks();

    service = new EventsService(eventModelMock as unknown as Model<Event>);
  });

  describe('create', () => {
    it('should create and save an event', async () => {
      const eventData = {
        title: 'Summer Festival',
        description: 'Music festival',
        date: '2027-07-15T18:00:00.000Z',
        location: 'Agadir',
        ticketCategories: [],
      };

      const savedEvent = { ...eventData, _id: 'event123' };

      saveMock.mockResolvedValue(savedEvent);

      const result = await service.create(eventData as any);

      expect(eventModelMock).toHaveBeenCalledWith(eventData);
      expect(saveMock).toHaveBeenCalled();
      expect(result).toEqual(savedEvent);
    });
  });

  describe('findOne', () => {
    it('should return an event when it exists', async () => {
      const event = {
        _id: 'event123',
        title: 'Summer Festival',
      };

      const execMock = jest.fn().mockResolvedValue(event);

      findByIdMock.mockReturnValue({
        exec: execMock,
      });

      const result = await service.findOne('event123');

      expect(findByIdMock).toHaveBeenCalledWith('event123');
      expect(result).toEqual(event);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      const execMock = jest.fn().mockResolvedValue(null);

      findByIdMock.mockReturnValue({
        exec: execMock,
      });

      await expect(service.findOne('unknown-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update an existing event', async () => {
      const updatedEvent = {
        _id: 'event123',
        title: 'Updated Festival',
      };

      const updateData = {
        title: 'Updated Festival',
      };

      const execMock = jest.fn().mockResolvedValue(updatedEvent);

      findByIdAndUpdateMock.mockReturnValue({
        exec: execMock,
      });

      const result = await service.update('event123', updateData);

      expect(findByIdAndUpdateMock).toHaveBeenCalledWith(
        'event123',
        updateData,
        { new: true, runValidators: true },
      );

      expect(result).toEqual(updatedEvent);
    });

    it('should throw NotFoundException when event does not exist', async () => {
      const execMock = jest.fn().mockResolvedValue(null);
      findByIdAndUpdateMock.mockReturnValue({
        exec: execMock,
      });

      await expect(
        service.update('unknown-id', { title: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete an existing event', async () => {
      const deletedEvent = {
        _id: 'event123',
        title: 'Summer Festival',
      };

      const execMock = jest.fn().mockResolvedValue(deletedEvent);

      findByIdAndDeleteMock.mockReturnValue({
        exec: execMock,
      });

      const result = await service.remove('event123');

      expect(findByIdAndDeleteMock).toHaveBeenCalledWith('event123');

      expect(result).toEqual({
        message: 'Event deleted successfully',
      });
    });

    it('should throw NotFoundException when event does not exist', async () => {
      const execMock = jest.fn().mockResolvedValue(null);

      findByIdAndDeleteMock.mockReturnValue({
        exec: execMock,
      });

      await expect(service.remove('unknown-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated events', async () => {
      const events = [
        { _id: 'event1', title: 'Festival 1' },
        { _id: 'event2', title: 'Festival 2' },
      ];

      const findExecMock = jest.fn().mockResolvedValue(events);
      const limitMock = jest.fn().mockReturnValue({
        exec: findExecMock,
      });
      const skipMock = jest.fn().mockReturnValue({
        limit: limitMock,
      });

      findMock.mockReturnValue({
        skip: skipMock,
      });

      const countExecMock = jest.fn().mockResolvedValue(12);

      countDocumentsMock.mockReturnValue({
        exec: countExecMock,
      });

      const result = await service.findAll({
        page: 2,
        limit: 5,
      });

      expect(findMock).toHaveBeenCalledWith({});
      expect(skipMock).toHaveBeenCalledWith(5);
      expect(limitMock).toHaveBeenCalledWith(5);
      expect(countDocumentsMock).toHaveBeenCalledWith({});

      expect(result).toEqual({
        data: events,
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
      });
    });
    it('should throw BadRequestException when startDate is after endDate', async () => {
      await expect(
        service.findAll({
          startDate: '2027-12-31',
          endDate: '2027-01-01',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(findMock).not.toHaveBeenCalled();
      expect(countDocumentsMock).not.toHaveBeenCalled();
    });
    it('should filter events by ticket category', async () => {
      const events = [
        {
          _id: 'event1',
          title: 'Summer Festival',
          ticketCategories: [{ name: 'VIP' }],
        },
      ];

      const execMock = jest.fn().mockResolvedValue(events);

      const limitMock = jest.fn().mockReturnValue({
        exec: execMock,
      });

      const skipMock = jest.fn().mockReturnValue({
        limit: limitMock,
      });

      findMock.mockReturnValue({
        skip: skipMock,
      });

      const countExecMock = jest.fn().mockResolvedValue(1);

      countDocumentsMock.mockReturnValue({
        exec: countExecMock,
      });

      const result = await service.findAll({
        category: 'VIP',
      });

      const expectedFilter = {
        'ticketCategories.name': 'VIP',
      };

      expect(findMock).toHaveBeenCalledWith(expectedFilter);
      expect(countDocumentsMock).toHaveBeenCalledWith(expectedFilter);
      expect(result.data).toEqual(events);
      expect(result.total).toBe(1);
    });
  });
});
