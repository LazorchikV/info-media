import { Body, Controller, Inject, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { UploadMediaDto } from './dto/upload-media.dto';
import { MediaService } from './media.service';

@Roles(Role.ADMIN)
@Controller('admin/media')
export class MediaController {
  constructor(@Inject(MediaService) private readonly media: MediaService) {}

  @Post()
  upload(@Body() dto: UploadMediaDto) {
    return this.media.upload(dto);
  }
}
