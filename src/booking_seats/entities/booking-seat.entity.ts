import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { BookingEntity } from '../../bookings/entities/booking.entity.js';
import { SeatEntity } from '../../seats/entities/seat.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';

@Entity('booking_seats')
@Unique(['screening', 'seat'])
export class BookingSeatEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  price: number;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @ManyToOne(() => BookingEntity, (booking) => booking.booking_seats, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'booking_id' })
  booking: Relation<BookingEntity>;

  @ManyToOne(() => SeatEntity, (seat) => seat.booking_seats)
  @JoinColumn({ name: 'seat_id' })
  seat: Relation<SeatEntity>;

  @ManyToOne(() => ScreeningEntity)
  @JoinColumn({ name: 'screening_id' })
  screening: Relation<ScreeningEntity>;
}
