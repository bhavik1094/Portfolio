import dimensions from '../assets/project-previews/dimensions.json';
import { aureliaViews, invoxaViews, nastaViews, solarViews } from '../seo/projects.mjs';

const previews = import.meta.glob('../assets/project-previews/*.webp', { eager: true, query: '?url', import: 'default' });
const formats = ['avif', 'webp', 'png', 'jpg', 'jpeg', 'svg'];
const discoveredPaths = Object.keys(import.meta.glob('/public/images/projects/*.{avif,webp,png,jpg,jpeg,svg}', { eager: true }));
// Each project's filename stems also define its case-study reading order.
const projectViews = {
  'shree-krishna-nasta-house': new Map(nastaViews),
  'adhyashakti-solar': new Map(solarViews),
  'aurelia-admin': new Map(aureliaViews),
  invoxa: new Map(invoxaViews),
  'invoiceflow-ui': new Map([
    ['', 'dashboard'], ['new-invoice', 'builder'], ['invoice-preview', 'document'],
    ['customers', 'customers'], ['reports', 'reports'], ['mobile-dashboard', 'mobile'],
  ]),
  'luxora-ecommerce': new Map([
    ['', 'home'], ['collection', 'collection'], ['product-detail', 'product'],
    ['cart-drawer', 'cart'], ['checkout', 'checkout'], ['mobile-home', 'mobileHome'],
    ['mobile-product', 'mobileProduct'],
  ]),
};

/** Resolve only files discovered by Vite. SVG artwork is never called a screenshot. */
export const resolveProjectAssets = (projectId, paths = discoveredPaths, baseUrl = import.meta.env.BASE_URL) => {
  const views = projectViews[projectId];
  const candidates = paths.flatMap((path) => {
    const filename = path.split('/').pop();
    const extension = filename.split('.').pop().toLowerCase();
    const stem = filename.slice(0, -(extension.length + 1));
    if (!formats.includes(extension) || (stem !== projectId && !stem.startsWith(`${projectId}-`))) return [];
    const suffix = stem.slice(projectId.length).replace(/^-/, '');
    const src = `${baseUrl.replace(/\/?$/, '/')}images/projects/${filename}`;
    const size = dimensions[filename];
    const sources = size?.widths.map(width => {
      const preview = previews[`../assets/project-previews/${stem}-${width}.webp`];
      return `${preview} ${width}w`;
    });
    return [{
      filename, stem, extension, suffix,
      src, width: size?.width, height: size?.height,
      srcSet: sources?.length ? [...sources, `${src} ${size.width}w`].join(', ') : undefined,
      mobile: /(?:^|-)(?:mobile|phone)(?:-|$)/.test(suffix),
      decorative: extension === 'svg',
      view: extension !== 'svg' ? views?.get(suffix) : undefined,
    }];
  });
  candidates.sort((a, b) => {
    const rank = (asset) => asset.suffix === '' ? 0 : asset.suffix === 'desktop' ? 1 : asset.mobile ? 3 : 2;
    return Number(a.decorative) - Number(b.decorative) || rank(a) - rank(b)
      || a.stem.localeCompare(b.stem, undefined, { numeric: true })
      || formats.indexOf(a.extension) - formats.indexOf(b.extension);
  });
  const seen = new Set();
  const unique = candidates.filter((asset) => {
    if (seen.has(asset.stem)) return false;
    seen.add(asset.stem);
    return true;
  });
  const screenshots = unique.filter((asset) => !asset.decorative);
  if (views) {
    const order = [...views.values()];
    const rank = asset => asset.view ? order.indexOf(asset.view) : order.length;
    screenshots.sort((a, b) => rank(a) - rank(b));
  }
  return screenshots.length ? screenshots : unique;
};

export default resolveProjectAssets;
