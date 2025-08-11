import { Metadata } from 'src/metadata/entities/metadatum.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity()
export class SmartMeter {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp' })
  timestamp: Date;

  @Column({ nullable: true })
  cpe: string;

  @Column({ type: 'float', default: 0 })
  active_energy: number;
}
