import { IsString, MaxLength, MinLength } from 'class-validator';

export class UploadMediaDto {
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  fileName!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  contentType!: string;

  @IsString()
  @MinLength(30)
  dataUrl!: string;
}
