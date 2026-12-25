
import {
    Body,
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
} from '@nestjs/common';

import { FeedbackService } from './feedback.service.js';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto.js';

@Controller('api/feedback')
export class FeedbackController {
    constructor(
        private readonly feedbackService: FeedbackService,
    ) { }

    // POST /api/feedback
    @Post()
    create(@Body() body: unknown) {
        const input = SubmitFeedbackDto.validate(body);

        return this.feedbackService.create(input);
    }

    // GET /api/feedback
    @Get()
    findAll() {
        return this.feedbackService.findAll();
    }

    // GET /api/feedback/:id
    @Get(':id')
    findById(@Param('id', ParseUUIDPipe) id: string) {
        return this.feedbackService.findById(id);
    }
}
