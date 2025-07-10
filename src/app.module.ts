import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UserManagementModule } from './controllers/user-management/user-management.module';
import { ServiceManagementModule } from './controllers/service-management/service-management.module';
import { AuthModule } from './controllers/auth/auth.module';
import { JwtAuthGuard } from './config/guards/jwt-auth.guard';
import { APP_GUARD } from '@nestjs/core';
import { HealthModule } from './config/health/health.module';
import { BookingManagementModule } from './controllers/booking-management/booking-management.module';
import { CollectionModule } from './controllers/collection/collection.module';
import { DashboardModule } from './controllers/dashboard/dashboard.module';
import { ReportsModule } from './controllers/reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRoot(process.env.MONGODB_URI),
    UserManagementModule,
    ServiceManagementModule,
    BookingManagementModule,
    AuthModule,
    HealthModule,
    CollectionModule,
    DashboardModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
