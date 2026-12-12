import {createRequire} from 'node:module';

const {hashPassword} = createRequire(import.meta.url)('../lib/password.js');

function finish(text) {
  const password = String(text).replace(/\r?\n$/, '');
  try {
    process.stdout.write(hashPassword(password) + '\n');
  } catch {
    process.stderr.write('password must be 12 to 200 characters\n');
    process.exit(1);
  }
}

if (process.stdin.isTTY) {
  process.stderr.write('pipe a password on stdin\n');
  process.exit(1);
}

let data = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  data += chunk;
  if (data.length > 400) process.exit(1);
});
process.stdin.on('end', () => finish(data));
