import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateLineAnnotationDto {
  @IsString()
  @IsNotEmpty()
  youtubeId: string;

  @ValidateIf((input: CreateLineAnnotationDto) => input.lineId == null)
  @IsString()
  @IsNotEmpty()
  lineUid?: string;

  @ValidateIf((input: CreateLineAnnotationDto) => !input.lineUid)
  @IsInt()
  @Min(1)
  lineId?: number;

  @IsInt()
  @Min(0)
  start: number;

  @IsInt()
  @Min(0)
  end: number;

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsOptional()
  @IsString()
  createdBy?: string;
}
