import { Controller, Post, Body, Get , Param, Delete, Patch , Query } from '@nestjs/common';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { GetEventsQueryDto } from './dto/get-events-query.dto.js';
@Controller('events')
export class EventsController {
    constructor(
        private readonly eventsService: EventsService,
    ) {}

    @Post()
    create(@Body() createEventDto: CreateEventDto) {
        return this.eventsService.create(createEventDto);
    }
    // @Get()
    // findAll(){
    //     return this.eventsService.findAll();
    // }
    @Get(':id')
    findOne(@Param('id', ParseObjectIdPipe) id: string) {
        return this.eventsService.findOne(id);
    }
    @Patch(':id')
    update(
        @Param('id', ParseObjectIdPipe) id:string,
        @Body() updateEventDto:UpdateEventDto,
    ){
        return this.eventsService.update(id, updateEventDto);
    }

    @Delete(':id')
    remove(@Param('id', ParseObjectIdPipe) id:string){
        return this.eventsService.remove(id);
    }
    @Get()
    findAll(@Query() query: GetEventsQueryDto){
        return this.eventsService.findAll(query);
    }

}
