export class JsonStrategy {

  async stream(cursor: any, res: any, columns: any[]) {

    res.write('[');

    let first = true;

    const readChunk = async () => {

      cursor.read(1000, (err: any, rows: any[]) => {

        if (err) {
          throw err;
        }

        if (!rows.length) {

          res.write(']');
          res.end();

          return;
        }

        for (const row of rows) {

          const transformed: any = {};

          columns.forEach((col: any) => {
            transformed[col.target] = row[col.source];
          });

          if (!first) {
            res.write(',');
          }

          res.write(JSON.stringify(transformed));

          first = false;
        }

        setImmediate(readChunk);
      });
    };

    readChunk();
  }
}