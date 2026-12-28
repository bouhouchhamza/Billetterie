import {
    IsString,
    IsNotEmpty,
    IsNumber,
    IsInt,
    Min,
    Validate,
} from 'class-validator';
import { IsStockValid } from './validators/is-stock-valid.validator.js';

export class CreateTicketCategoryDto{
    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsNumber()
    @Min(0)
    price!: number

    @IsInt()
    @Min(1)
    capacity!: number

    @IsInt()
    @Min(0)
    @Validate(IsStockValid)
    stock!: number    
}