// Regenerate only when the studio lights or Three.js PMREM format change.
// Uses the same external Puppeteer installation as measure-performance.mjs.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
const requireTool = createRequire(join(resolve(process.env.PORTFOLIO_BENCH_MODULES), 'resolve.cjs'));
const server = createServer((req,res) => {
  if (req.url === '/') { res.setHeader('Content-Type','text/html'); return res.end('<!doctype html>'); }
  if (!['/three.module.js','/three.core.js'].includes(req.url)) { res.writeHead(404); return res.end(); }
  res.setHeader('Content-Type','text/javascript');
  res.end(readFileSync('node_modules/three/build'+req.url));
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  browser = await requireTool('puppeteer-core').launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']});
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:'+server.address().port);
  const image = await page.evaluate(async () => {
    const T = await import('/three.module.js');
    const renderer = new T.WebGLRenderer();
    const studio = new T.Scene();
    studio.background = new T.Color(0x41454b);
    const cards = [
      [[7,3.1],[-2.8,3,5],0xffe7c9,3.1], [[1,8],[-4.5,0,3],0xc3d6ea,3.6],
      [[7,1.6],[3,-2.5,6],0xb39276,2], [[3,7],[5,1,-2],0xffffff,3],
    ];
    for (const [size,position,color,intensity] of cards) {
      const mat = new T.MeshBasicMaterial({color,side:T.DoubleSide});
      mat.color.multiplyScalar(intensity);
      const card = new T.Mesh(new T.PlaneGeometry(...size),mat);
      card.position.set(...position); card.lookAt(0,0,0); studio.add(card);
    }
    const generator = new T.PMREMGenerator(renderer);
    const cube = generator.fromScene(studio,.035);
    const gl = renderer.getContext();
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(256,128);
    let out = 0;
    for (let face=0;face<6;face++) {
      // Loaded cubes use a left-handed reflection basis. Mirror the captured faces in X.
      const sourceFace = [1,0,2,3,4,5][face];
      for (let level=0;level<6;level++) {
        const side = 256 >> level;
        renderer.setRenderTarget(cube,sourceFace,level);
        const raw = new Float32Array(side*side*4);
        gl.readPixels(0,0,side,side,gl.RGBA,gl.FLOAT,raw);
        if (gl.getError() !== gl.NO_ERROR || !raw.some(v=>v>0)) throw new Error('Invalid studio mip '+level);
        for (let y=0;y<side;y+=4) for(let x=side-4;x>=0;x-=4) {
          for(let c=0;c<3;c++){
            let sum=0;
            for(let dy=0;dy<4;dy++) for(let dx=0;dx<4;dx++) sum+=raw[((y+dy)*side+x+dx)*4+c];
            pixels.data[out++]=Math.round(sum*255/(16*4));
          }
          pixels.data[out++]=255;
        }
      }
    }
    ctx.putImageData(pixels,0,0);
    cube.dispose(); generator.dispose(); renderer.dispose();
    return canvas.toDataURL('image/png').split(',')[1];
  });
  writeFileSync('src/assets/studio-reflections.png',Buffer.from(image,'base64'));
} finally { await browser?.close(); server.close(); }
