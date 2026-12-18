import { randomUUID } from 'node:crypto';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './common/prisma/prisma.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { CoursesModule } from './modules/courses/courses.module';
import { EnrollmentsModule } from './modules/enrollments/enrollments.module';
import { AssignmentsModule } from './modules/assignments/assignments.module';
import { PracticeModule } from './modules/practice/practice.module';
import { CertificatesModule } from './modules/certificates/certificates.module';
import { AffiliatesModule } from './modules/affiliates/affiliates.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { FormsModule } from './modules/forms/forms.module';
import { GeoModule } from './modules/geo/geo.module';
import { LiveClassesModule } from './modules/live-classes/live-classes.module';
import { AdminModule } from './modules/admin/admin.module';
import { InstructorModule } from './modules/instructor/instructor.module';
import { SupportModule } from './modules/support/support.module';
import { QuillModule } from './modules/quill/quill.module';
import { AuditModule } from './common/audit/audit.service';
import { SupabaseAdminModule } from './common/supabase-admin/supabase-admin.service';
import { MemoryCacheModule } from './common/cache/memory-cache.service';
import { R2Module } from './common/r2/r2.service';
import { WebinarsModule } from './modules/webinars/webinars.module';
import { CartModule } from './modules/cart/cart.module';
import { InternsModule } from './modules/interns/interns.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        genReqId: (req) => req.headers['x-request-id'] ?? randomUUID(),
        transport:
          process.env.NODE_ENV === 'production' ? undefined : { target: 'pino-pretty' },
      },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.THROTTLE_TTL ?? 60_000),
        limit: Number(process.env.THROTTLE_LIMIT ?? 100),
      },
    ]),
    // Powers WebinarReminderCronService's sweep -- the only scheduled job
    // in this codebase so far.
    ScheduleModule.forRoot(),
    PrismaModule,
    AuditModule,
    SupabaseAdminModule,
    MemoryCacheModule,
    R2Module,
    HealthModule,
    AuthModule,
    CoursesModule,
    EnrollmentsModule,
    AssignmentsModule,
    PracticeModule,
    CertificatesModule,
    AffiliatesModule,
    PaymentsModule,
    NotificationsModule,
    FormsModule,
    GeoModule,
    LiveClassesModule,
    AdminModule,
    InstructorModule,
    SupportModule,
    QuillModule,
    WebinarsModule,
    CartModule,
    InternsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
