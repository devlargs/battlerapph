import {
  Body,
  Controller,
  Headers,
  Ip,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FeedbackSuccessResponse } from 'src/modules/feedback';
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
}
