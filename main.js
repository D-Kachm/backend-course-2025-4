const { program } = require('commander');
const fs = require('fs').promises;
const http = require('http');

program
  .requiredOption('-i, --input <path>', 'input file path')
  .requiredOption('-h, --host <host>', 'server host')
  .requiredOption('-p, --port <port>', 'server port');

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
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('File read successfully');
    } catch (err) {
      res.writeHead(500);
      res.end('Internal Server Error');
    }
  });

  server.listen(options.port, options.host, () => {
    console.log(`Server running at http://${options.host}:${options.port}/`);
  });
};

startServer();