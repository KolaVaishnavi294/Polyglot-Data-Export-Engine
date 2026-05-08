import { Response } from 'express';

export interface ExportStrategy {

  stream(
    cursor: any,
    res: Response,
    columns: any[]
  ): Promise<void>;
}