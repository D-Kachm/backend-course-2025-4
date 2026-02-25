const { program } = require('commander');

program
  .requiredOption('-i, --input <path>', 'input file path')
  .requiredOption('-h, --host <host>', 'server host')
  .requiredOption('-p, --port <port>', 'server port');

program.parse(process.argv);
const options = program.opts();