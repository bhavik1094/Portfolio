import { readFileSync } from 'node:fs';
import { aureliaViews, invoxaViews, nastaViews, projectMetadata, solarViews } from '../src/seo/projects.mjs';
import { homeGraph, homeTitle, identity, languages, locales, route } from '../src/seo/routes.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const attr = escape;
const list = items => '<ul>' + items.map(item => '<li>' + escape(item) + '</li>').join('') + '</ul>';
const paragraphs = items => items.map(text => '<p>' + escape(text) + '</p>').join('');
const link = (url, label, extra = '') => `<a href="${attr(url)}" ${extra}>${escape(label)}</a>`;
const json = data => JSON.stringify(data).replace(/</g, '\\u003c');
export const copies = Object.fromEntries(Object.keys(languages).map(lang => [lang, JSON.parse(readFileSync(new URL('../src/locales/'+lang+'/common.json', import.meta.url), 'utf8'))]));
export const pages = Object.keys(languages).flatMap(lang => [undefined, ...Object.keys(projectMetadata)].map(id => ({lang, id, path: route(lang, id)})));

const dimensions = JSON.parse(readFileSync(new URL('../src/assets/project-previews/dimensions.json', import.meta.url), 'utf8'));
export const photo = id => 'images/projects/' + (id === 'invoxa' ? 'invoxa-dashboard' : id) + '.webp';
export const brandLinks = base => `<link rel="icon" href="${base}favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="${base}brand.svg"><link rel="apple-touch-icon" sizes="180x180" href="${base}apple-touch-icon.png"><link rel="manifest" href="${base}manifest.json">`;
export const initialTheme = `<meta name="theme-color" content="#090a0b"><script>try{document.documentElement.dataset.theme=localStorage.getItem('portfolioTheme')==='light'?'light':'dark'}catch{document.documentElement.dataset.theme='dark'}</script>`;

export function seoHead({ origin, indexable, verification }, lang, id) {
  const d = copies[lang], project = d.projects.items.find(p => p.id === id);
  const url = origin + route(lang, id), home = origin + route(lang);
  const title = project ? project.title + ' · ' + project.scope + ' | Bhavik Patel' : homeTitle(d);
  const description = project ? project.story : d.seo.description;
  const image = origin + 'social/' + (id || 'bhavik-patel') + '.jpg';
  const imageAlt = project ? project.title + ' · Bhavik Patel' : 'Bhavik Patel · Senior Software Engineer · React & ASP.NET Core';
  let graph = homeGraph(origin, lang, d);
  if (project) {
    const workType = projectMetadata[id].category.includes('dashboard') || projectMetadata[id].device === 'luxora' ? 'WebApplication' : 'CreativeWork';
    graph = { '@context':'https://schema.org', '@graph': [
      { '@type':'WebPage', '@id':url+'#page', url, name:title, description, inLanguage:lang, isPartOf:{'@id':origin+'#website'}, mainEntity:{'@id':origin+'#work-'+id}, breadcrumb:{'@id':url+'#breadcrumb'} },
      { '@type':workType, '@id':origin+'#work-'+id, name:project.title, description:project.story, author:{'@id':origin+'#person', '@type':'Person', name:identity.name, url:origin}, url:projectMetadata[id].liveUrl, image:origin+photo(id), keywords:project.technologies },
      { '@type':'BreadcrumbList', '@id':url+'#breadcrumb', itemListElement:[
        {'@type':'ListItem',position:1,name:identity.name,item:home}, {'@type':'ListItem',position:2,name:project.title,item:url},
      ] },
    ] };
  }
  return [
    `<title>${escape(title)}</title><meta name="description" content="${attr(description)}"><meta name="author" content="Bhavik Patel">`,
    `<meta name="robots" content="${indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow'}"><link rel="canonical" href="${attr(url)}">`,
    ...Object.keys(languages).concat('x-default').map(code => `<link rel="alternate" hreflang="${code}" href="${attr(origin+route(code === 'x-default' ? 'en' : code,id))}">`),
    ...Object.entries({type:project?'article':'profile',site_name:'Bhavik Patel',locale:locales[lang],url,title,description,image,'image:type':'image/jpeg','image:width':'1200','image:height':'630','image:alt':imageAlt}).map(([key,value])=>`<meta property="og:${key}" content="${attr(value)}">`),
    ...Object.entries({card:'summary_large_image',title,description,image,'image:alt':imageAlt}).map(([key,value])=>`<meta name="twitter:${key}" content="${attr(value)}">`),
    verification && indexable && !id ? `<meta name="google-site-verification" content="${attr(verification)}">` : '',
    `<script type="application/ld+json">${json(graph)}</script>`,
  ].join('\n');
}

function langLinks(base, id, lang, d) {
  return `<details class="reader-languages"><summary>${escape(languages[lang])}</summary><nav aria-label="${attr(d.language.ariaLabel)}">${Object.entries(languages).map(([code,name]) => link(base + route(code,id), name, `lang="${code}" hreflang="${code}" data-language="${code}"` + (code===lang?' aria-current="page"':''))).join('')}</nav></details>`;
}
const section = (id, title, html) => `<section id="${id}"><h2>${escape(title)}</h2>${html}</section>`;
const entry = (title, body) => `<article><h3>${escape(title)}</h3>${body}</article>`;
export function homeBody(base, lang, hero) {
  const d = copies[lang], current = base + route(lang);
  return `<div class="static-home"><header class="static-nav">${link(current,identity.name)}<nav>${link('#projects',d.nav.projects)} ${link('#contact',d.nav.contact)}</nav></header><main>${hero}<div class="static-reading">
    ${section('about',d.about.title,paragraphs(d.about.paragraphs))}
    ${section('projects',d.projects.title,d.projects.items.map(p=>`<article><h3>${link(base+route(lang,p.id),p.title)}</h3><p>${escape(p.story)}</p></article>`).join(''))}
    ${section('services',d.services.title,d.services.items.map(s=>entry(s.title,paragraphs([s.body]))).join(''))}
    ${section('process',d.process.title,d.process.steps.map(s=>entry(s.title,paragraphs([s.body]))).join(''))}
    ${section('skills',d.skills.title,d.skills.groups.map(s=>entry(s.title,paragraphs([s.items.join(' · ')]))).join(''))}
    ${section('experience',d.experience.title,d.experience.roles.map(s=>entry(s.company,paragraphs([s.role+' · '+s.period])+list(s.points))).join(''))}
    ${section('education',d.education.title,d.education.items.map(s=>entry(s.institution,paragraphs([s.degree,s.period,...(s.cgpa ? [d.education.cgpa+' '+s.cgpa] : [])]))).join(''))}
    ${section('achievements',d.achievements.title,d.achievements.items.map(s=>entry(s.title,paragraphs([s.description]))).join(''))}
    ${section('contact',d.contact.title,paragraphs([d.contact.description])+[link('mailto:'+identity.email,identity.email),link(identity.github,'GitHub'),link(identity.linkedin,'LinkedIn'),link(base+'Bhavik%20M%20Patel%20Resume.pdf',d.resume.download,'download')].join(' · '))}
    ${langLinks(base,undefined,lang,d)}</div></main></div>`;
}

export function projectPage(settings, lang, id, assets) {
  const { base } = settings;
  const d=copies[lang], p=d.projects.items.find(item=>item.id===id), m=projectMetadata[id];
  const home=base+route(lang), actual=photo(id).startsWith('images/');
  const links = [link(m.liveUrl,d.projects.liveDemo,'data-event="live_demo"'), ...(m.githubUrl?[link(m.githubUrl,'GitHub')]:[])];
  const heading = escape(p.title).replace(/\S+-\S+/g, word => '<span class="reader-word">'+word+'</span>');
  const group = (heading, body) => `<section><h2>${escape(heading)}</h2>${body}</section>`;
  const galleryViews = { invoxa: invoxaViews, 'aurelia-admin': aureliaViews, 'adhyashakti-solar': solarViews, 'shree-krishna-nasta-house': nastaViews }[id];
  function galleryImage(suffix, view, lead = false) {
    const stem = suffix ? id + '-' + suffix : id;
    const src = base + 'images/projects/' + stem + '.webp';
    const { width, height, widths } = dimensions[stem + '.webp'];
    const alt = view === m.lead ? p.screenshotAlt : d.projects[m.device+'Views'][view];
    const sources = widths.flatMap(w => {
      const name = stem + '-' + w + '.webp';
      const path = settings.previewPaths ? settings.previewPaths.get(name) : 'src/assets/project-previews/' + name;
      return path ? [base + path + ' ' + w + 'w'] : [];
    });
    const sizes = lead ? '(max-width: 720px) 90vw, 550px' : '(max-width: 720px) 90vw, 510px';
    const image = `<img src="${src}"${sources.length ? ' srcset="' + sources.join(', ') + '" sizes="' + sizes + '"' : ''} width="${width}" height="${height}" alt="${attr(alt)}" decoding="async"${lead ? '' : ' loading="lazy"'}>`;
    return lead ? image : `<figure>${image}<figcaption>${link(src, alt, 'aria-label="'+attr(d.projects.openScreenshot.replace('{{name}}',alt))+'"')}</figcaption></figure>`;
  }
  const gallery = galleryViews ? `<section class="reader-gallery"><h2>${escape(d.projects.galleryLabel)}</h2><div>${galleryViews.map(([suffix,view])=>galleryImage(suffix,view)).join('')}</div></section>` : '';
  const leadSize = dimensions[photo(id).split('/').pop()] || {width:1200,height:800};
  const leadImage = galleryViews ? galleryImage(...galleryViews[0],true)
    : `<img src="${base+photo(id)}" alt="${actual?attr(p.screenshotAlt):''}" width="${leadSize.width}" height="${leadSize.height}">`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${initialTheme}${brandLinks(base)}${seoHead(settings,lang,id)}${assets}</head>
  <body class="reader" data-project="${id}"><a class="reader-skip" href="#case">${escape(d.nav.skipContent)}</a>
  <header class="reader-nav">${link(home,identity.name)}<div>${langLinks(base,id,lang,d)}<button hidden data-theme-toggle aria-label="${attr(d.nav.toggleTheme)}" title="${attr(d.nav.toggleTheme)}">◐</button></div></header>
  <main id="case"><div class="reader-lead"><div><p class="reader-kicker">${link(home+'#projects',d.projects.title)} / ${escape(p.scope)}</p><h1>${heading}</h1><p class="reader-story">${escape(p.story)}</p><div class="reader-actions">${links.join(' ')}</div></div>
  <figure class="reader-image">${leadImage}</figure></div>
  <div class="reader-details">${group(d.projects.overviewLabel,paragraphs([p.overview || p.description]))}
  ${p.problemSolved?group(d.projects.problemLabel,paragraphs([p.problemSolved])):''}
  ${p.features?.length?group(d.projects.featuresLabel,list(p.features)):''}
  ${p.implementation?.length || p.architecture?.length?group(d.projects.implementationLabel,list(p.implementation || p.architecture)):''}
  ${group(d.projects.technologiesLabel,list(p.technologies))}
  </div>${gallery}</main><footer>${link(home+'#projects',d.hero.viewProjects)} ${link(home+'#contact',d.about.hireMe)}</footer></body></html>`;
}

export const sitemap = origin => '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(({path}) => '  <url><loc>'+escape(origin+path)+'</loc></url>').join('\n')+'\n</urlset>\n';
