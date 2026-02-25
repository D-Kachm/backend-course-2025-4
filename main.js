const { program } = require('commander');
const fs = require('fs').promises;
const http = require('http');
const { XMLBuilder } = require('fast-xml-parser');

program
  .requiredOption('-i, --input <path>', 'шлях до файлу для читання')
  .requiredOption('-h, --host <host>', 'адреса сервера')
  .requiredOption('-p, --port <port>', 'порт сервера');

program.helpOption('-e, --help', 'довідка');
program.parse(process.argv);
const options = program.opts();

const startServer = async () => {
  try {
    await fs.access(options.input);
  } catch (err) {
    console.error('Cannot find input file');
    process.exit(1);
  }

  const server = http.createServer(async (req, res) => {
    try {
      const fileContent = await fs.readFile(options.input, 'utf-8');

      const lines = fileContent.trim().split('\n');
      const data = lines.map(line => JSON.parse(line));

      const url = new URL(req.url, `http://${options.host}:${options.port}`);
      const query = url.searchParams;

      let filteredData = data;

      if (query.get('survived') === 'true') {
        filteredData = filteredData.filter(p => p.Survived === "1");
      }

      const passengers = filteredData.map(p => {
        const passengerObj = { 
            name: p.Name, 
            ticket: p.Ticket 
        };
        if (query.get('age') === 'true') {
          passengerObj.age = p.Age !== null ? p.Age : ''; 
        }
        return passengerObj;
      });

      const xmlObj = {
        passengers: {
          passenger: passengers
        }
      };

      const builder = new XMLBuilder({ format: true });
      const xmlContent = builder.build(xmlObj);

      res.writeHead(200, { 'Content-Type': 'application/xml' });
      res.end(xmlContent);

    } catch (err) {
      res.writeHead(500);
      res.end('Internal Server Error');
    }
  });

  server.listen(options.port, options.host, () => {
    console.log(`Сервер запущено: http://${options.host}:${options.port}/`);
  });
};

startServer();