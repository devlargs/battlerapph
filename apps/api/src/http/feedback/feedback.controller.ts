import {
  Body,
  Controller,
  Get,
  Headers,
  Ip,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FeedbackSuccessResponse } from 'src/modules/feedback';
import { Feedback } from 'src/modules/feedback/feedback.model';
import { RestAuthGuard } from '../../modules/auth/rest-auth.guard';
import { CreateFeedbackInput } from '../../modules/feedback/feedback.input';
import { FeedbackService } from '../../modules/feedback/feedback.service';

@Controller('api/feedback')
@UseGuards(RestAuthGuard)
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  async createFeedback(
    @Body() input: CreateFeedbackInput,
    @Headers() headers: Record<string, string>,
    @Ip() ipAddress: string,
    @Req() req: { user: { id: string } },
  ): Promise<FeedbackSuccessResponse> {
    const createdBy = req.user.id;
    const clientIp =
      ipAddress ||
      headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      headers['x-real-ip'];

    return this.feedbackService.create({ ...input, createdBy }, clientIp);
  }

  @Get('user/:userId')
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
}
