import parquet from 'parquetjs-lite';
import fs from 'fs';

export class ParquetStrategy {

  async stream(cursor: any, res: any, columns: any[]) {

    // Ensure exports directory exists
    if (!fs.existsSync('/app/exports')) {
      fs.mkdirSync('/app/exports', {
        recursive: true
      });
    }

    const schemaDefinition: any = {};

    columns.forEach((col: any) => {

      schemaDefinition[col.target] = {
        type: 'UTF8'
      };
    });

    const schema = new parquet.ParquetSchema(
      schemaDefinition
    );

    const filePath = '/app/exports/temp.parquet';

    const writer = await parquet.ParquetWriter.openFile(
      schema,
      filePath
    );

    const readChunk = async (): Promise<void> => {

      return new Promise((resolve, reject) => {

        cursor.read(
          1000,

          async (err: any, rows: any[]) => {

            if (err) {
              return reject(err);
            }

            // No more rows
            if (!rows.length) {

              await writer.close();

              res.setHeader(
                'Content-Type',
                'application/octet-stream'
              );

              res.setHeader(
                'Content-Disposition',
                'attachment; filename="export.parquet"'
              );

              const stream = fs.createReadStream(
                filePath
              );

              stream.pipe(res);

              stream.on('end', () => {

                // Cleanup temp file
                fs.unlinkSync(filePath);

                resolve();
              });

              stream.on('error', (streamErr) => {
                reject(streamErr);
              });

              return;
            }

            // Write rows to parquet
            for (const row of rows) {

              const transformed: any = {};

              columns.forEach((col: any) => {

                transformed[col.target] =
                  JSON.stringify(row[col.source]);
              });

              await writer.appendRow(transformed);
            }

            resolve(readChunk());
          }
        );
      });
    };

    await readChunk();
  }
}