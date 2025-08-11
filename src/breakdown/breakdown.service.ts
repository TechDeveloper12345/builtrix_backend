import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EnergyData } from './entities/breakdown.entity';
import { Repository } from 'typeorm';
import { SmartMeter } from 'src/smartmeter/entities/smartmeter.entity';

@Injectable()
export class BreakdownService {
  constructor(
    @InjectRepository(EnergyData)
    private readonly energyDataRepo: Repository<EnergyData>,
    @InjectRepository(SmartMeter)
    private readonly smartMeterRepo: Repository<SmartMeter>,
  ) {}

  async fetchBreakdownData(year = 2023) {
    // 1. Fetch hourly active_energy totals from smart_meter
    const hourlySmartMeters = await this.smartMeterRepo
      .createQueryBuilder('sm')
      .select(`DATE_TRUNC('hour', sm.timestamp)`, 'hour')
      .addSelect('sm.cpe', 'cpe')
      .addSelect('SUM(sm.active_energy)', 'total_active_energy')
      .where(`EXTRACT(YEAR FROM sm.timestamp) = :year`, { year })
      .groupBy('hour, sm.cpe')
      .getRawMany();

    // 2. Fetch hourly energy breakdown percentages
    const hourlyBreakdowns = await this.energyDataRepo
      .createQueryBuilder('ed')
      .select(`DATE_TRUNC('hour', ed.timestamp)`, 'hour')
      .addSelect('ed.renewable', 'renewable')
      .addSelect('ed.nonrenewable', 'nonrenewable')
      .addSelect('ed.hydropumpedstorage', 'hydropumpedstorage')
      .addSelect('ed.unknown', 'unknown')
      .addSelect('ed.renewable_biomass', 'renewable_biomass')
      .addSelect('ed.renewable_hydro', 'renewable_hydro')
      .addSelect('ed.renewable_solar', 'renewable_solar')
      .addSelect('ed.renewable_wind', 'renewable_wind')
      .addSelect('ed.renewable_geothermal', 'renewable_geothermal')
      .addSelect('ed.renewable_otherrenewable', 'renewable_otherrenewable')
      .addSelect('ed.nonrenewable_coal', 'nonrenewable_coal')
      .addSelect('ed.nonrenewable_gas', 'nonrenewable_gas')
      .addSelect('ed.nonrenewable_nuclear', 'nonrenewable_nuclear')
      .addSelect('ed.nonrenewable_oil', 'nonrenewable_oil')
      .where(`EXTRACT(YEAR FROM ed.timestamp) = :year`, { year })
      .groupBy(
        'hour, ed.renewable, ed.nonrenewable, ed.hydropumpedstorage, ed.unknown, ed.renewable_biomass, ed.renewable_hydro, ed.renewable_solar, ed.renewable_wind, ed.renewable_geothermal, ed.renewable_otherrenewable, ed.nonrenewable_coal, ed.nonrenewable_gas, ed.nonrenewable_nuclear, ed.nonrenewable_oil',
      )
      .getRawMany();

    // 3. Merge hourly active_energy with breakdown percentages
    const merged = hourlySmartMeters
      .map((smart) => {
        const breakdown = hourlyBreakdowns.find(
          (b) => b.hour.getTime() === smart.hour.getTime(),
        );
        if (!breakdown) return null;

        const total = parseFloat(smart.total_active_energy);

        // Multiply active_energy by each percentage
        return {
          hour: smart.hour,
          renewable: total * parseFloat(breakdown.renewable),
          nonrenewable: total * parseFloat(breakdown.nonrenewable),
          hydropumpedstorage: total * parseFloat(breakdown.hydropumpedstorage),
          unknown: total * parseFloat(breakdown.unknown),

          // Renewable breakdown
          renewable_biomass: total * parseFloat(breakdown.renewable_biomass),
          renewable_hydro: total * parseFloat(breakdown.renewable_hydro),
          renewable_solar: total * parseFloat(breakdown.renewable_solar),
          renewable_wind: total * parseFloat(breakdown.renewable_wind),
          renewable_geothermal:
            total * parseFloat(breakdown.renewable_geothermal),
          renewable_otherrenewable:
            total * parseFloat(breakdown.renewable_otherrenewable),

          // Nonrenewable breakdown
          nonrenewable_coal: total * parseFloat(breakdown.nonrenewable_coal),
          nonrenewable_gas: total * parseFloat(breakdown.nonrenewable_gas),
          nonrenewable_nuclear:
            total * parseFloat(breakdown.nonrenewable_nuclear),
          nonrenewable_oil: total * parseFloat(breakdown.nonrenewable_oil),
        };
      })
      .filter(Boolean);

    // 4. Aggregate totals for chart data
    const totalRenewable = merged.reduce(
      (sum, r) => (r ? sum + r.renewable : sum),
      0,
    );
    const totalNonrenewable = merged.reduce(
      (sum, r) => (r ? sum + r.nonrenewable : sum),
      0,
    );
    const totalHydroStorage = merged.reduce(
      (sum, r) => (r ? sum + r.hydropumpedstorage : sum),
      0,
    );

    const barChartTotal =
      totalRenewable + totalNonrenewable + totalHydroStorage;

    const barChartData = [
      { name: 'Renewable', value: +totalRenewable.toFixed(2) },
      { name: 'Non Renewable', value: +totalNonrenewable.toFixed(2) },
      { name: 'unknown', value: +totalHydroStorage.toFixed(2) },
    ].map((item) => ({
      ...item,
      percent:
        barChartTotal > 0
          ? +((item.value / barChartTotal) * 100).toFixed(2)
          : 0,
    }));

    const pieRenewableTotal = merged.reduce(
      (sum, r) =>
        r
          ? sum +
            r.renewable_solar +
            r.renewable_wind +
            r.renewable_biomass +
            r.renewable_hydro
          : sum,
      0,
    );
    const pieRenewable = [
      {
        name: 'renewable solar',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.renewable_solar : sum), 0)
          .toFixed(2),
      },
      {
        name: 'renewable wind',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.renewable_wind : sum), 0)
          .toFixed(2),
      },
      {
        name: 'renewable biomass',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.renewable_biomass : sum), 0)
          .toFixed(2),
      },
      {
        name: 'renewable hydro',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.renewable_hydro : sum), 0)
          .toFixed(2),
      },
    ].map((item) => ({
      ...item,
      percent:
        pieRenewableTotal > 0
          ? +((item.value / pieRenewableTotal) * 100).toFixed(2)
          : 0,
    }));

    const pieNonrenewableTotal = merged.reduce(
      (sum, r) =>
        r
          ? sum +
            r.nonrenewable_oil +
            r.nonrenewable_nuclear +
            r.nonrenewable_coal +
            r.nonrenewable_gas
          : sum,
      0,
    );
    const pieNonrenewable = [
      {
        name: 'nonrenewable oil',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.nonrenewable_oil : sum), 0)
          .toFixed(2),
      },
      {
        name: 'nonrenewable nuclear',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.nonrenewable_nuclear : sum), 0)
          .toFixed(2),
      },
      {
        name: 'nonrenewable coal',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.nonrenewable_coal : sum), 0)
          .toFixed(2),
      },
      {
        name: 'nonrenewable gas',
        value: +merged
          .reduce((sum, r) => (r ? sum + r.nonrenewable_gas : sum), 0)
          .toFixed(2),
      },
    ].map((item) => ({
      ...item,
      percent:
        pieNonrenewableTotal > 0
          ? +((item.value / pieNonrenewableTotal) * 100).toFixed(2)
          : 0,
    }));

    const pieHydroStorageTotal = totalHydroStorage;
    const pieHydroStorage = [
      { name: 'HydroStorage', value: +totalHydroStorage.toFixed(2) },
    ].map((item) => ({
      ...item,
      percent:
        pieHydroStorageTotal > 0
          ? +((item.value / pieHydroStorageTotal) * 100).toFixed(2)
          : 0,
    }));

    // 5. Return in the format the React component expects
    return {
      dataBar: barChartData,
      dataPie1: pieRenewable,
      dataPie2: pieNonrenewable,
      dataPie3: pieHydroStorage,
    };
  }
}
