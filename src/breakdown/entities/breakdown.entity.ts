import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('energydata')
export class EnergyData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp' })
  timestamp: Date;

  @Column({ type: 'float', nullable: true })
  renewable_biomass: number;

  @Column({ type: 'float', nullable: true })
  renewable_hydro: number;

  @Column({ type: 'float', nullable: true })
  renewable_solar: number;

  @Column({ type: 'float', nullable: true })
  renewable_wind: number;

  @Column({ type: 'float', nullable: true })
  renewable_geothermal: number;

  @Column({ type: 'float', nullable: true })
  renewable_otherrenewable: number;

  @Column({ type: 'float', nullable: true })
  renewable: number;

  @Column({ type: 'float', nullable: true })
  nonrenewable_coal: number;

  @Column({ type: 'float', nullable: true })
  nonrenewable_gas: number;

  @Column({ type: 'float', nullable: true })
  nonrenewable_nuclear: number;

  @Column({ type: 'float', nullable: true })
  nonrenewable_oil: number;

  @Column({ type: 'float', nullable: true })
  nonrenewable: number;

  @Column({ type: 'float', nullable: true })
  hydropumpedstorage: number;

  @Column({ type: 'float', nullable: true })
  unknown: number;
}
