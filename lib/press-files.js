'use strict';
const {createHash} = require('node:crypto');
const {get, put} = require('@vercel/blob');

// Keep customer filenames out of the Blob path and the public site.
function privatePath(path) {
  return 'press/inquiries/' + createHash('sha256').update(path).digest('hex');
}
async function putAttachment(path, buffer, mime) {
  await put(privatePath(path), buffer, {
    access: 'private', addRandomSuffix: false, allowOverwrite: false,
    contentType: mime || 'application/octet-stream'
  });
}
async function readAttachment(path) {
  const file = await get(privatePath(path), {access: 'private', useCache: false});
  if (!file || file.statusCode !== 200) return null;
  return {buffer: Buffer.from(await new Response(file.stream).arrayBuffer()), mime: file.blob.contentType};
}
module.exports = {putAttachment, readAttachment};
