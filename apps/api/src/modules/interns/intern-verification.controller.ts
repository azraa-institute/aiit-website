import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { InternVerificationResult } from '@aiit/shared';
import { InternsService } from './interns.service';

/**
 * Public, unauthenticated -- anyone handed a reference number (a university
 * placement office, the intern themselves) can confirm it's genuine, the
 * whole point of the reference number existing. No guard, and
 * InternsService.verifyByReferenceNumber() never includes email.
 *
 * A query param, not `/:referenceNumber` -- the reference number scheme is
 * slash-delimited ("AZRAA/HR/INTERN/2026/014"), and an encoded slash (%2F)
 * in an Express path segment is unreliable across proxies/versions; a query
 * string has no such gotcha.
 */
@Controller('interns/verify')
@Throttle({ default: { limit: 20, ttl: 60_000 } })
export class InternVerificationController {
  constructor(private readonly interns: InternsService) {}

  @Get()
  verify(@Query('referenceNumber') referenceNumber?: string): Promise<InternVerificationResult> {
    if (!referenceNumber?.trim()) throw new BadRequestException('Give a reference number to verify.');
    return this.interns.verifyByReferenceNumber(referenceNumber);
  }
}
