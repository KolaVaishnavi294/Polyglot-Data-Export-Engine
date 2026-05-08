export class XmlStrategy {

  async stream(cursor: any, res: any, columns: any[]) {

    res.write('<?xml version="1.0" encoding="UTF-8"?>');
    res.write('<records>');

    const escapeXml = (unsafe: any): string => {

      return String(unsafe)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    };

    const objectToXml = (obj: any): string => {

      let xml = '';

      for (const key in obj) {

        const value = obj[key];

        if (Array.isArray(value)) {

          xml += `<${key}>`;

          value.forEach((item) => {

            xml += `<item>${escapeXml(item)}</item>`;

          });

          xml += `</${key}>`;

        } else if (
          typeof value === 'object' &&
          value !== null
        ) {

          xml += `<${key}>${objectToXml(value)}</${key}>`;

        } else {

          xml += `<${key}>${escapeXml(value)}</${key}>`;
        }
      }

      return xml;
    };

    const readChunk = async () => {

      cursor.read(1000, (err: any, rows: any[]) => {

        if (err) {
          throw err;
        }

        if (!rows.length) {

          res.write('</records>');
          res.end();

          return;
        }

        for (const row of rows) {

          let xml = '<record>';

          columns.forEach((col: any) => {

            const value = row[col.source];

            if (
              typeof value === 'object' &&
              value !== null
            ) {

              xml += `<${col.target}>${objectToXml(value)}</${col.target}>`;

            } else {

              xml += `<${col.target}>${escapeXml(value)}</${col.target}>`;
            }
          });

          xml += '</record>';

          res.write(xml);
        }

        setImmediate(readChunk);
      });
    };

    readChunk();
  }
}