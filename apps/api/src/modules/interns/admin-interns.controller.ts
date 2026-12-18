import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Intern, Paginated } from '@aiit/shared';
import { JwtGuard, type AuthenticatedUser } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../../common/audit/audit.service';
import { InternsService } from './interns.service';
import { CreateInternDto } from './dto/create-intern.dto';
import { UpdateInternDto } from './dto/update-intern.dto';
import { ListInternsQueryDto } from './dto/list-interns.dto';

/** Not learner-callable -- these are HR's own records, see the schema comment on the Intern model. */
@Controller('admin/interns')
@UseGuards(JwtGuard, RolesGuard)
@Roles('admin')
@Throttle({ default: { limit: 60, ttl: 60_000 } })
export class AdminInternsController {
  constructor(
    private readonly interns: InternsService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  list(@Query() query: ListInternsQueryDto): Promise<Paginated<Intern>> {
    return this.interns.adminList(query);
  }

  @Post()
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateInternDto): Promise<Intern> {
    const intern = await this.interns.create(dto);
    await this.audit.record(user.userId, 'intern.create', 'intern', intern.id, { referenceNumber: intern.referenceNumber });
    return intern;
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateInternDto,
  ): Promise<Intern> {
    const intern = await this.interns.update(id, dto);
    await this.audit.record(user.userId, 'intern.update', 'intern', id, { fields: Object.keys(dto) });
    return intern;
  }
}
