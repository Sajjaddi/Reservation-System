import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity.js';
import { ScreeningEntity } from '../../screenings/entities/screening.entity.js';
import { BookingSeatEntity } from '../../booking_seats/entities/booking-seat.entity.js';
import { PaymentEntity } from '../../payments/entities/payment.entity.js';

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

@Entity('booking')
export class BookingEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @Column()
  total_amount: number;

  @Column({ type: 'timestamptz' })
  expires_at: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user: Relation<UserEntity>;

  @ManyToOne(() => ScreeningEntity, (screening) => screening.booking)
  @JoinColumn({ name: 'screening_id' })
  screening: ScreeningEntity;

  @OneToMany(() => BookingSeatEntity, (bookingSeat) => bookingSeat.booking)
  booking_seats: BookingSeatEntity[];

  @OneToMany(() => PaymentEntity, (payment) => payment.booking)
  payments: PaymentEntity[];
}
