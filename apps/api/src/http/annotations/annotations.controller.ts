import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RestAuthGuard } from 'src/guards/rest-auth.guard';
import { CreateLineAnnotationDto } from '../../modules/line-annotation/line-annotation.dto';
import { LineAnnotationService } from '../../modules/line-annotation/line-annotation.service';
import {
  LineAnnotationItem,
  LineAnnotationsByYoutubeResponse,
} from '../../modules/line-annotation/line-annotation.types';

@Controller('api/annotations')
export class AnnotationsController {
  constructor(private readonly lineAnnotationService: LineAnnotationService) {}

  @Post()
  @UseGuards(RestAuthGuard)
  async createAnnotation(
    @Body() input: CreateLineAnnotationDto,
    @Req() req: { user: { id: string } },
  ): Promise<LineAnnotationItem> {
    return this.lineAnnotationService.create(
      { ...input, createdBy: req.user.id },
      req.user.id,
    );
  }

  @Get('by-youtube/:youtubeId')
  async getAnnotationsByYoutubeId(
    @Param('youtubeId') youtubeId: string,
  ): Promise<LineAnnotationsByYoutubeResponse> {
    return this.lineAnnotationService.getByYoutubeId(youtubeId);
  }
}
