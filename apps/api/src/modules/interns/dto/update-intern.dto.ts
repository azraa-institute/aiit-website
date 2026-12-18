import { IsDateString, IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { InternStatus } from '@aiit/shared';

const STATUSES: InternStatus[] = ['offered', 'accepted', 'active', 'completed', 'withdrawn'];

/** Every field optional -- an edit touches whichever fields changed, not the whole record. Reference number is still editable here (a data-entry correction), unlike Certificate.credentialId, since this isn't a credential a holder has already been handed. */
export class UpdateInternDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  referenceNumber?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  fullName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  position?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  university?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  supervisorName?: string;

  @IsOptional()
  @IsDateString()
  offerDate?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsIn(STATUSES)
  status?: InternStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  statusNote?: string;
}
