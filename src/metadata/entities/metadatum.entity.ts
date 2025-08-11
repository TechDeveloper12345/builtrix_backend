import { SmartMeter } from 'src/smartmeter/entities/smartmeter.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity({ name: 'metadata' })
export class Metadata {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false, unique: true })
  cpe: string;

  @Column('decimal', { precision: 10, scale: 6, nullable: false })
  lat: number;

  @Column('decimal', { precision: 10, scale: 6, nullable: false })
  lon: number;

  @Column('decimal', { precision: 15, scale: 2, nullable: false })
  totalarea: number;

  @Column({ nullable: false })
  name: string;

  @Column({ type: 'text', nullable: false })
  fulladdress: string;
}
