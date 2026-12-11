// WebP/JPEG 크기만 읽는 작은 도우미 (외부 의존성 없음)
import {readFile} from 'node:fs/promises';
export async function imageSize(url){
  const b=await readFile(url);
  if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'){
    const k=b.toString('ascii',12,16);
    if(k==='VP8X')return {width:1+b.readUIntLE(24,3),height:1+b.readUIntLE(27,3)};
    if(k==='VP8 ')return {width:b.readUInt16LE(26)&0x3fff,height:b.readUInt16LE(28)&0x3fff};
    if(k==='VP8L'){const n=b.readUInt32LE(21);return {width:(n&0x3fff)+1,height:((n>>14)&0x3fff)+1};}
  }
  throw new Error('unsupported image '+url);
}
