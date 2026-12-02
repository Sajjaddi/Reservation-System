import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { HallEntity } from '../../halls/entities/hall.entity.js';
import { BookingSeatEntity } from '../../booking_seats/entities/booking_seat.entity.js';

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
  hall: HallEntity;

  @OneToMany(() => BookingSeatEntity, (bookingSeat) => bookingSeat.seat)
  @JoinColumn({ name: 'seat_id' })
  booking_seats: BookingSeatEntity[];
}
