import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class CommonHelperService {
  constructor() {}

  public generateJwtToken(payload: { email: string }): {
    access_token: string;
    refresh_token: string;
  } {
    const access_token = jwt.sign(payload, `${process.env.ACCESS_JWT_SECRET}`, {
      expiresIn: '24h',
    });

    const refresh_token = jwt.sign(
      payload,
      `${process.env.REFRESH_JWT_SECRET}`,
      { expiresIn: '7d' },
    );
    return { access_token, refresh_token };
  }
}
