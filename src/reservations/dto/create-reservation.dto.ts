import { IsMongoId, IsString, IsNotEmpty, IsInt, Min } from 'class-validator';

export class CreateReservationDto {
    @IsMongoId()
    eventId: string;

    @IsString()
    @IsNotEmpty()
    category: string;

    @IsInt()
    @Min(1)
    quantity: number;
}
