import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BookingEntity } from '../../bookings/entities/booking.entity.js';
import { MovieEntity } from '../../movies/entities/movie.entity.js';
import { HallEntity } from '../../halls/entities/hall.entity.js';

@Entity('screenings')
export class ScreeningEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamptz' })
  starts_at: Date;

  @Column({ type: 'timestamptz' })
  ends_at: Date;

  @Column()
  ticket_price: number;

  @ManyToOne(() => MovieEntity)
  @JoinColumn({ name: 'movie_id' })
  movie: MovieEntity;

  @ManyToOne(() => HallEntity, (hall) => hall.screening)
  @JoinColumn({ name: 'hall_id' })
  hall: HallEntity;

  @OneToMany(() => BookingEntity, (booking) => booking.screening)
  booking: BookingEntity[];
}
