import {
    IsString,
    IsNotEmpty,
    IsDateString,
    IsArray,
    ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer';
import { CreateTicketCategoryDto } from './create-ticket-category.dto.js';


export class CreateEventDto  {

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsDateString()
    date: string;

    @IsString()
    @IsNotEmpty()
    venue: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateTicketCategoryDto)
    ticketCategories: CreateTicketCategoryDto[];

}