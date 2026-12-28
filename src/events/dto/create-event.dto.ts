import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsString,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateTicketCategoryDto } from './create-ticket-category.dto.js';

export class CreateEventDto {
    @IsString()
    @IsNotEmpty()
    title!: string;

    @IsString()
    @IsNotEmpty()
    description!: string;

    @IsDateString()
    date!: string;
    
    @IsString()
    @IsNotEmpty()
    location!: string

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true})
    @Type(()=>CreateTicketCategoryDto)
    ticketCategories!: CreateTicketCategoryDto[];
}