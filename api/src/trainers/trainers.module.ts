import { Module } from '@nestjs/common';
import { TrainersController } from './trainers.controller';
import { TrainersService } from './trainers.service';
import { TrainingController } from './training.controller';
import { TrainingService } from './training.service';

@Module({ controllers: [TrainersController, TrainingController], providers: [TrainersService, TrainingService] })
export class TrainersModule {}
