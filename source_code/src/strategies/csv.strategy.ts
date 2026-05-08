import { format } from '@fast-csv/format';

export class CsvStrategy {

  async stream(cursor: any, res: any, columns: any[]) {

    const csvStream = format({
      headers: columns.map((c: any) => c.target),
    });

    csvStream.pipe(res);

    const readChunk = async () => {

      cursor.read(10000, (err: any, rows: any[]) => {

        if (err) {
          throw err;
        }

        if (!rows.length) {
          csvStream.end();
          return;
        }

        for (const row of rows) {

          const transformed: any = {};

          columns.forEach((col: any) => {

            transformed[col.target] =
              typeof row[col.source] === 'object'
                ? JSON.stringify(row[col.source])
                : row[col.source];
          });

          csvStream.write(transformed);
        }

        setImmediate(readChunk);
      });
    };

    readChunk();
  }
}