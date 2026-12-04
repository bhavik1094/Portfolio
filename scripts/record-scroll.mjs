import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';

// Optional browser QA capture. The encoder is a local executable, outside the app bundle.
export async function recordScroll({ send, socket, evaluate, until, navigateHome, viewport, output, profile }) {
  await viewport(1440, 900);
  await navigateHome();
  await until("document.querySelector('.work-scroll-rail')", 'Recording requires the desktop showcase');
  const folder = join(profile, 'film');
  mkdirSync(folder);
  const frames = [];
  const capture = (event) => {
    const { method, params } = JSON.parse(event.data);
    if (method !== 'Page.screencastFrame') return;
    void send('Page.screencastFrameAck', {sessionId:params.sessionId}).catch(() => {});
    const file = 'frame-' + frames.length + '.jpg';
    writeFileSync(join(folder, file), Buffer.from(params.data, 'base64'));
    frames.push({file, time:params.metadata.timestamp});
  };
  socket.addEventListener('message', capture);
  try {
    await send('Page.startScreencast', {format:'jpeg',quality:80,maxWidth:1152,maxHeight:720});
    await delay(650);
    // Drive native document scroll. Read the actual section positions after fonts and media load.
    await evaluate(`(() => {
      const top = el => scrollY + el.getBoundingClientRect().top;
      const rail = document.querySelector('.work-scroll-rail');
      const start = top(rail);
      const sections = [...document.querySelectorAll('main > section, main > footer')];
      const stops = [[0,0]];
      for (const section of sections.slice(1)) {
        const position = Math.max(0, top(section)-68);
        const previous = stops.at(-1);
        stops.push([previous[0] + Math.min(2300, Math.max(850, (position-previous[1])*.7)), position]);
        if (section.id === 'projects') {
          stops.push([stops.at(-1)[0]+820,start]);
          const planes = rail.querySelectorAll('.work-device-plane').length;
          for (let i=0;i<planes;i++) {
            const y = start + i*(rail.offsetHeight-innerHeight)/(planes-1);
            if (i) stops.push([stops.at(-1)[0]+970, y]);
            stops.push([stops.at(-1)[0]+350, y]);
          }
        }
      }
      stops.push([stops.at(-1)[0]+800, document.documentElement.scrollHeight-innerHeight]);
      const begin = performance.now();
      let index = 1;
      function move(time) {
        const elapsed = time-begin;
        while (index<stops.length-1 && elapsed>=stops[index][0]) index++;
        const [a,y] = stops[index-1], [b,z] = stops[index];
        const u = Math.max(0,Math.min(1,(elapsed-a)/(b-a)));
        window.scrollTo({top:y+(z-y)*u*u*(3-2*u),behavior:'instant'});
        if (elapsed<b) requestAnimationFrame(move);
        else window.qaFilmDone = true;
      }
      requestAnimationFrame(move);
    })()`);
    await until('window.qaFilmDone', 'Scrolling did not reach the footer', 60000);
    await delay(550);
  } finally {
    await send('Page.stopScreencast');
    socket.removeEventListener('message', capture);
  }
  assert.ok(frames.length > 20, 'Chrome supplied too few frames');
  const manifest = ['ffconcat version 1.0'];
  frames.forEach(({file,time}, i) => {
    manifest.push("file '" + file + "'", 'duration ' + Math.max(.001, (frames[i+1]?.time ?? (time+.4))-time).toFixed(5));
  });
  manifest.push("file '" + frames.at(-1).file + "'");
  const inputs = join(folder,'frames.ffconcat');
  writeFileSync(inputs, manifest.join('\n'));
  const file = 'portfolio-scroll.mp4';
  await promisify(execFile)(process.env.PORTFOLIO_FFMPEG || 'ffmpeg',
    ['-hide_banner','-loglevel','error','-y','-f','concat','-i',inputs,'-vf','fps=24','-c:v','libx264','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',join(output,file)]);
  return {file, capturedBrowserFrames:frames.length, elapsedSeconds:+(frames.at(-1).time-frames[0].time).toFixed(2), viewport:'1440x900', method:'Chrome DevTools screencast, timestamped native scroll'};
}
