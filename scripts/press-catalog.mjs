import {randomUUID,createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {posts,PUBLISHED} from '../blog-src/posts.mjs';
import seed from '../lib/books-seed.js';
import map from '../lib/posts-map.js';
import backend from '../lib/redis-store.js';

export function snapshot(){
  const books = seed.map((book,i)=>{
    const at=new Date(Date.UTC(2026,11,12,0,0,i)).toISOString();
    return {...book,id:randomUUID(),created_at:at,updated_at:at};
  });
  const rows=posts.map(post=>{
    const data=map.rowFromPost(post,PUBLISHED);
    if(!books.some(b=>b.slug===data.book)) throw Error('Missing book');
    return {...data,id:randomUUID(),created_at:data.publish_at,updated_at:data.publish_at};
  });
  for(const group of [books,rows]) if(!group.length || new Set(group.map(r=>r.slug)).size!==group.length) throw Error('Catalog slug');
  return {books,posts:rows};
}
export async function install(run, data) {
  const value=JSON.stringify(data);
  if(Buffer.byteLength(value)>4000000)throw Error('catalog size');
  if(!await run('SET',backend.CATALOG,value,'NX'))throw Error('Existing catalog protected');
  if(await run('GET',backend.CATALOG)!==value)throw Error('Readback mismatch');
  return createHash('sha256').update(value).digest('hex');
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const link=JSON.parse(readFileSync('.vercel/project.json','utf8'));
  if(link.projectName!=='speakers-press'||process.argv[2]!=='--seed-empty')throw Error('Check destination');
  const data=snapshot();
  if(await backend.command('DBSIZE')!==0)throw Error('Not an empty database');
  console.log({sha256:await install(backend.command,data),books:data.books.length,posts:data.posts.length});
}
