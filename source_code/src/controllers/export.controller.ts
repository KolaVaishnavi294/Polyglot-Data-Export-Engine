import { Request, Response } from 'express';

import Cursor from 'pg-cursor';

import zlib from 'zlib';

import { pool } from '../config/db';

import {
  createJob,
  getJob
} from '../services/export.service';

import { benchmarkExports }
  from '../services/benchmark.service';

import { CsvStrategy }
  from '../strategies/csv.strategy';

import { JsonStrategy }
  from '../strategies/json.strategy';

import { XmlStrategy }
  from '../strategies/xml.strategy';

import { ParquetStrategy }
  from '../strategies/parquet.strategy';

const strategyMap: any = {

  csv: new CsvStrategy(),

  json: new JsonStrategy(),

  xml: new XmlStrategy(),

  parquet: new ParquetStrategy(),
};

export const createExport = async (
  req: Request,
  res: Response
) => {

  const job = createJob(req.body);

  return res.status(201).json({

    exportId: job.exportId,

    status: 'pending',
  });
};

export const downloadExport = async (
  req: Request,
  res: Response
) => {

  try {

    const exportId =
      req.params.exportId as string;

    const job = getJob(exportId);

    if (!job) {

      return res.status(404).json({
        error: 'Job not found'
      });
    }

    const client = await pool.connect();

    const columns = job.columns;

    const query = `SELECT ${columns
      .map((c: any) => c.source)
      .join(',')} FROM records`;

    const cursor = client.query(
      new Cursor(query)
    );

    const strategy =
      strategyMap[job.format];

    const contentTypes: any = {

      csv: 'text/csv',

      json: 'application/json',

      xml: 'application/xml',

      parquet: 'application/octet-stream',
    };

    res.setHeader(
      'Content-Type',
      contentTypes[job.format]
    );

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="export.${job.format}"`
    );

    if (
      job.compression === 'gzip' &&
      job.format !== 'parquet'
    ) {

      res.setHeader(
        'Content-Encoding',
        'gzip'
      );

      const gzip =
        zlib.createGzip();

      gzip.pipe(res);

      await strategy.stream(
        cursor,
        gzip,
        columns
      );

    } else {

      await strategy.stream(
        cursor,
        res,
        columns
      );
    }

    cursor.close(() => {
      client.release();
    });

  } catch (error: any) {

    return res.status(500).json({

      error: error.message
    });
  }
};

export const benchmark = async (
  req: Request,
  res: Response
) => {

  const results =
    await benchmarkExports();

  return res.status(200).json(
    results
  );
};