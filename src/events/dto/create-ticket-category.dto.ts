import { from } from "rxjs";
import {
    IsString,
    IsNotEmpty,
    IsNumber,
    Min,
    Max,
} from 'class-validator'


export class CreateTicketCategoryDto {
     @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(0.01)
  price: number;

  @IsNumber()
  @Min(1)
  capacity: number;

  @IsNumber()
  @Min(0)
  @Max(1000000)
  availableStock: number;
}