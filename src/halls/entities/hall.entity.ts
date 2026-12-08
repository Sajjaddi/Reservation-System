import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { SeatEntity } from '../../seats/entities/seat.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';

@Entity('halls')
export class HallEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  capacity: number;

  @OneToMany(() => SeatEntity, (seatEntity) => seatEntity.hall)
  seats: Relation<SeatEntity[]>;

  @OneToMany(() => ScreeningEntity, (screeningEntity) => screeningEntity.hall)
  screening: ScreeningEntity[];
}
