import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RestAuthGuard } from 'src/guards/rest-auth.guard';
import { FeedbackSuccessResponse } from 'src/modules/feedback';
import { Feedback } from 'src/modules/feedback/feedback.model';
import { ClientIp } from '../../modules/common/ip';
import { CreateFeedbackInput } from '../../modules/feedback/feedback.input';
import { FeedbackService } from '../../modules/feedback/feedback.service';

@Controller('api/feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  @UseGuards(RestAuthGuard)
  async createFeedback(
    @Body() input: CreateFeedbackInput,
    @ClientIp() clientIp: string,
    @Req() req: { user: { id: string } },
  ): Promise<FeedbackSuccessResponse> {
    const createdBy = req.user.id;

    return this.feedbackService.create({ ...input, createdBy }, clientIp);
  }

  @Get('user/:userId')
  @UseGuards(RestAuthGuard)
  async getUserFeedback(
    @Param('userId') userId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ): Promise<{
    data: Feedback[];
    pageInfo: {
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalCount: number;
      totalPages: number;
      currentPage: number;
    };
  }> {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;

    return this.feedbackService.getUserFeedbackWithSlugs(
      userId,
      pageNum,
      limitNum,
    );
  }

  @Get('previousEdits/:pageId')
  async getPreviousEdits(
    @Param('pageId') pageId: string,
  ): Promise<{ id: string; username: string }[]> {
    return this.feedbackService.getPreviousEdits(pageId);
  }
}
