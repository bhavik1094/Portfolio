import { readFileSync } from 'node:fs';
import { createServer, loadEnv } from 'vite';
import { brandLinks, copies, homeBody, initialTheme, pages, projectPage, seoHead, sitemap } from './seo-pages.mjs';

const defaultOrigin = 'https://portfolio-one-chi-o4gkv1v1wf.vercel.app/';
const template = () => readFileSync('index.html', 'utf8');
const notFound = base => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page not found | Bhavik Patel</title><main><h1>Page not found</h1><a href="${base}">Return to Bhavik Patel’s portfolio</a></main></html>`;

export function portfolioSeo() {
  let settings, renderer, development;
  const openings = new Map();
  const heroModule = async () => {
    // Use Vite's JSX and asset transforms for the same hero used in the browser.
    const server = await createServer({ configFile:false, base:settings.base, appType:'custom',
      esbuild:{loader:'jsx',include:/src\/.*\.js$/,exclude:[],jsx:'automatic'}, optimizeDeps:{noDiscovery:true},
      server:{middlewareMode:true,hmr:false,watch:null} });
    try { return (await server.ssrLoadModule('/scripts/render-opening.jsx')).default; }
    finally { await server.close(); }
  };
  async function initialHome(lang) {
    if (!openings.has(lang)) {
      renderer ??= heroModule();
      const render=await renderer;
      const opening=await render(lang,copies[lang]);
      // The document already specifies the responsive LCP preload.
      openings.set(lang,homeBody(settings.base,lang,opening.replace(/<link\b[^>]*rel="preload"[^>]*\/?\s*>/gi,'')));
    }
    return openings.get(lang);
  }
  const block = (name, content) => `<!--${name}-->${content}<!--/${name}-->`;
  const replace = (html,name,content) => html.replace(new RegExp('<!--'+name+'-->[\\s\\S]*?<!--/'+name+'-->'),()=>block(name,content));
  async function home(html,lang) {
    html=html.replace(/<html lang="[^"]*"/, '<html lang="'+lang+'"');
    html=replace(html,'seo',seoHead(settings,lang));
    return replace(html,'opening',await initialHome(lang));
  }
  const robots=()=> 'User-agent: *\nAllow: /\n\nSitemap: '+settings.origin+'sitemap.xml\n';
  const devAssets = () => `<script type="module" src="${settings.base}src/seo/casePage.js"></script><link rel="stylesheet" href="${settings.base}src/seo/reading.css">`;
  return {
    name:'portfolio-static-pages', enforce:'post',
    configResolved(config) {
      const env={...loadEnv(config.mode,config.envDir || config.root,''),...process.env};
      const origin = new URL(env.SITE_URL || defaultOrigin);
      if (origin.protocol !== 'https:' || origin.href !== origin.origin+'/' || origin.username || origin.password) throw new Error('SITE_URL must be an HTTPS origin without a path, credentials, query or fragment.');
      settings={base:config.base,origin:origin.href,verification:env.GOOGLE_SITE_VERIFICATION,
        indexable:config.base==='/' && env.VERCEL_ENV !== 'preview' && env.VERCEL_ENV !== 'development'};
      development=config.command==='serve';
    },
    transformIndexHtml: {order:'post', async handler(html,ctx) {
      const path=(ctx.originalUrl || '').split('?')[0];
      const lang=development ? pages.find(page=>!page.id && settings.base+page.path===path)?.lang || 'en' : 'en';
      return home(html.replace('<!--brand-->',initialTheme+brandLinks(settings.base)),lang);
    }},
    configureServer(server) {
      server.middlewares.use(async (req,res,next)=>{
        const pathname=new URL(req.url,'http://localhost').pathname;
        if (!pathname.startsWith(settings.base)) return next();
        const relative=pathname.slice(settings.base.length);
        const send=(type,body,status=200)=>{res.statusCode=status;res.setHeader('Content-Type',type+'; charset=utf-8');res.end(body);};
        if (relative==='sitemap.xml') return send('application/xml',sitemap(settings.origin));
        if (relative==='robots.txt') return send('text/plain',robots());
        const page=pages.find(p=>p.path===relative || p.path===relative+'/');
        if (!page) {
          if (req.headers.accept?.includes('text/html') && !relative.includes('.') && !relative.startsWith('@')) return send('text/html',notFound(settings.base),404);
          return next();
        }
        if (!pathname.endsWith('/')) {res.writeHead(308,{Location:pathname+'/'+new URL(req.url,'http://localhost').search});return res.end();}
        try {
          if (page.id) return send('text/html',projectPage(settings,page.lang,page.id,devAssets()));
          if (page.path) return send('text/html',await server.transformIndexHtml('/index.html',template(),pathname));
          next();
        } catch (error) {next(error);}
      });
    },
    async generateBundle(options,bundle) {
      settings.previewPaths = new Map(Object.values(bundle).filter(file=>file.type==='asset')
        .flatMap(file=>(file.names || []).map(name=>[name,file.fileName])));
      const entry = Object.values(bundle).find(file=>file.type==='chunk' && file.isEntry && file.name==='casePage');
      const assets=[...entry.viteMetadata.importedCss].map(css=>`<link rel="stylesheet" href="${settings.base+css}">`).join('')+`<script type="module" src="${settings.base+entry.fileName}"></script>`;
      const emit=(fileName,source)=>this.emitFile({type:'asset',fileName,source});
      const english=bundle['index.html'].source;
      for (const {lang,id,path} of pages.filter(p=>p.path)) emit(path+'index.html',id?projectPage(settings,lang,id,assets):await home(english,lang));
      emit('sitemap.xml',sitemap(settings.origin));
      emit('robots.txt',robots());
      emit('404.html',notFound(settings.base));
    },
  };
}
