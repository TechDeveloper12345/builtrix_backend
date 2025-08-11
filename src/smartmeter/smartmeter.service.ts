/* eslint-disable */
import { HttpStatus, Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SmartMeter } from './entities/smartmeter.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { SmartMeterDTO } from './dto/smart-meter.dto';

@Injectable()
export class SmartmeterService {
  constructor(
    @InjectRepository(SmartMeter)
    private readonly smartMeterRepo: Repository<SmartMeter>,
  ) {}

  async getTotalEnergyConsumptionMostRecentYear(body: SmartMeterDTO) {
    const { month = 1, year, cpe } = body;
    // Step 1: Get the most recent year
    const mostRecentRecord = await this.smartMeterRepo
      .createQueryBuilder('sm')
      .select('MAX(sm.timestamp)', 'maxTimestamp')
      .getRawOne();

    if (!mostRecentRecord?.maxTimestamp) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'No smart meter data found',
      };
    }

    const mostRecentYear = year
      ? year
      : new Date(mostRecentRecord.maxTimestamp).getFullYear();

    // Step 2: Get summed active_energy per building for that year
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    // 1. Fetch monthly totals per building
    const rawResults = await this.smartMeterRepo
      .createQueryBuilder('smart_meter')
      .innerJoin('metadata', 'metadata', 'smart_meter.cpe = metadata.cpe')
      .select('metadata.name', 'name')
      .addSelect('EXTRACT(MONTH FROM smart_meter.timestamp)', 'month')
      .addSelect('SUM(smart_meter.active_energy)', 'active_energy')
      .where('EXTRACT(YEAR FROM smart_meter.timestamp) = :year', {
        year: mostRecentYear,
      })
      .groupBy('metadata.name')
      .addGroupBy('month')
      .orderBy('month', 'ASC')
      .addOrderBy('metadata.name', 'ASC')
      .getRawMany();

    const rawDayresults = await this.smartMeterRepo
      .createQueryBuilder('smart_meter')
      .innerJoin('metadata', 'metadata', 'smart_meter.cpe = metadata.cpe')
      .select('metadata.name', 'name')
      .addSelect('EXTRACT(DAY FROM smart_meter.timestamp)', 'day')
      .addSelect('SUM(smart_meter.active_energy)', 'active_energy')
      .where('EXTRACT(YEAR FROM smart_meter.timestamp) = :year', {
        year: mostRecentYear,
      })
      .andWhere('EXTRACT(MONTH FROM smart_meter.timestamp) = :month', {
        month: month,
      })
      .groupBy('metadata.name')
      .addGroupBy('day')
      .orderBy('day', 'ASC')
      .addOrderBy('metadata.name', 'ASC')
      .getRawMany();

    // 2. Pivot data
    const monthsData: any[] = monthNames.map((m) => ({ month: m }));

    rawResults.forEach((row) => {
      const monthIndex = Number(row.month) - 1;
      monthsData[monthIndex][row.name] = Number(row.active_energy);
    });

    // Fill missing months/buildings with 0
    monthsData.forEach((monthRow) => {
      rawResults.forEach((r) => {
        if (monthRow[r.name] === undefined) {
          monthRow[r.name] = 0;
        }
      });
    });

    const daysInMonth = new Date(mostRecentYear, month, 0).getDate();
    const daysData: any[] = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
    }));

    rawDayresults.forEach((row) => {
      const dayIndex = Number(row.day) - 1;
      daysData[dayIndex][row.name] = Number(row.active_energy);
    });

    // Step 4: Fill missing days/buildings with 0
    daysData.forEach((dayRow) => {
      rawDayresults.forEach((r) => {
        if (dayRow[r.name] === undefined) {
          dayRow[r.name] = 0;
        }
      });
    });

    return {
      year: mostRecentYear,
      data: monthsData,
      days: daysData,
    };
  }

  async getEnergyConsumptionByIntervals(body: {
    day: number;
    month: number;
    year: number;
    intervalMinutes?: number; // default: 15
  }) {
    const { day, month, year, intervalMinutes = 15 } = body;

    // Validate input
    if (!day || !month || !year) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'day, month, and year are required',
      };
    }

    // Query for the selected day, month, and year, grouped by interval
    // We'll use PostgreSQL's date_trunc and interval for grouping
    const results = await this.smartMeterRepo
      .createQueryBuilder('smart_meter')
      .innerJoin('metadata', 'metadata', 'smart_meter.cpe = metadata.cpe')
      .select(
        `TO_CHAR(date_trunc('minute', smart_meter.timestamp) - 
          INTERVAL '1 minute' * (EXTRACT(MINUTE FROM smart_meter.timestamp)::int % ${intervalMinutes}), 'HH24:MI')`,
        'time',
      )
      .addSelect('metadata.name', 'name')
      .addSelect('SUM(smart_meter.active_energy)', 'active_energy')
      .where('EXTRACT(YEAR FROM smart_meter.timestamp) = :year', { year })
      .andWhere('EXTRACT(MONTH FROM smart_meter.timestamp) = :month', { month })
      .andWhere('EXTRACT(DAY FROM smart_meter.timestamp) = :day', { day })
      .groupBy('time')
      .addGroupBy('metadata.name')
      .orderBy('time', 'ASC')
      .addOrderBy('metadata.name', 'ASC')
      .getRawMany();

    // Pivot the results to the desired format
    const timeMap: { [time: string]: any } = {};
    results.forEach((row) => {
      if (!timeMap[row.time]) {
        timeMap[row.time] = { time: row.time };
      }
      timeMap[row.time][row.name] = Number(row.active_energy);
    });

    // Fill missing buildings with 0 for each interval
    const buildingNames = Array.from(new Set(results.map((r) => r.name)));
    Object.values(timeMap).forEach((interval: any) => {
      buildingNames.forEach((name) => {
        if (interval[name] === undefined) {
          interval[name] = 0;
        }
      });
    });

    // Return as array sorted by time
    return Object.values(timeMap).sort((a: any, b: any) =>
      a.time.localeCompare(b.time),
    );
  }
}
