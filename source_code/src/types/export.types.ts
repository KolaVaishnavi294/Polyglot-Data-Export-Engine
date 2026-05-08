export interface ExportColumn {
  source: string;
  target: string;
}

export interface ExportJob {
  exportId: string;

  format: 'csv' | 'json' | 'xml' | 'parquet';

  columns: ExportColumn[];

  compression?: 'gzip';
}