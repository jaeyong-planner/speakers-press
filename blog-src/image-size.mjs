// WebP/PNG/JPEG 크기만 읽는 작은 도우미 (외부 의존성 없음)
import {readFile} from 'node:fs/promises';
export async function imageSize(url){
  const b=await readFile(url);
  if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'){
    const k=b.toString('ascii',12,16);
    if(k==='VP8X')return {width:1+b.readUIntLE(24,3),height:1+b.readUIntLE(27,3)};
    if(k==='VP8 ')return {width:b.readUInt16LE(26)&0x3fff,height:b.readUInt16LE(28)&0x3fff};
    if(k==='VP8L'){const n=b.readUInt32LE(21);return {width:(n&0x3fff)+1,height:((n>>14)&0x3fff)+1};}
  }
  if(b[0]===0x89&&b.toString('ascii',1,4)==='PNG')return {width:b.readUInt32BE(16),height:b.readUInt32BE(20)};
  if(b[0]===0xff&&b[1]===0xd8){let o=2;while(o<b.length){if(b[o]!==0xff){o++;continue;}const m=b[o+1];if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m))return {height:b.readUInt16BE(o+5),width:b.readUInt16BE(o+7)};o+=2+b.readUInt16BE(o+2);}}
  throw new Error('unsupported image '+url);
}
