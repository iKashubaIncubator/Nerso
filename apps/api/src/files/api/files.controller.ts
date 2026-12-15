import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { FilesClient } from '../infrastructure/files.client.js';

const uploadUrlSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1).max(100),
});

@Controller('files')
export class FilesController {
  constructor(private readonly filesClient: FilesClient) {}

  @Post('upload-url')
  createUploadUrl(
    @Body({ schema: uploadUrlSchema }) body: z.infer<typeof uploadUrlSchema>,
  ) {
    return this.filesClient.createUploadUrl(body);
  }

  @Get('download-url')
  getDownloadUrl(@Query('key', { schema: z.string().min(1) }) key: string) {
    return this.filesClient.getDownloadUrl(key);
  }
}
