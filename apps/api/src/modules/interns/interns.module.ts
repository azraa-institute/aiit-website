import { Module } from '@nestjs/common';
import { InternsService } from './interns.service';
import { AdminInternsController } from './admin-interns.controller';
import { InternVerificationController } from './intern-verification.controller';

@Module({
  controllers: [AdminInternsController, InternVerificationController],
  providers: [InternsService],
})
export class InternsModule {}
