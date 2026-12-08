import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { HallEntity } from '../../halls/entities/hall.entity.js';
import { BookingSeatEntity } from '../../booking_seats/entities/booking-seat.entity.js';

@Entity('seats')
@Unique(['hall', 'row_label', 'seat_number'])
export class SeatEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  row_label: string;

  @Column()
  seat_number: number;

  @ManyToOne(() => HallEntity, (hall) => hall.seats)
  @JoinColumn({ name: 'hall_id' })
  hall: Relation<HallEntity>;

  @OneToMany(() => BookingSeatEntity, (bookingSeat) => bookingSeat.seat)
  @JoinColumn({ name: 'seat_id' })
  booking_seats: BookingSeatEntity[];
}
