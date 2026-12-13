import React from 'react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n, { supportedLanguages } from './i18n';
import Projects, { ProjectArtwork } from './components/Projects';

const expectedProjects = [
  { id: 'invoiceflow-ui', title: 'InvoiceFlow UI', liveUrl: 'https://invoiceflow-ui.vercel.app/' },
  { id: 'luxora-ecommerce', title: 'Luxora E-commerce', liveUrl: 'https://luxora-ecommerce-template.vercel.app/' },
  { id: 'invoxa', title: 'Invoxa', liveUrl: 'https://invoxa-beige.vercel.app/' },
  { id: 'aurelia-admin', title: 'Aurelia Admin', liveUrl: 'https://aurelia-admin-five.vercel.app/' },
  { id: 'adhyashakti-solar', title: 'Adhyashakti Solar', liveUrl: 'https://adhyashakti-solar.vercel.app/' },
  { id: 'shree-krishna-nasta-house', title: 'Shree Krishna Nasta House', liveUrl: 'https://www.shreekrishnanastahouse.com/' },
  { id: 'smartgadgets', title: 'SmartGadgets', liveUrl: 'https://smartgadgets-gamma.vercel.app/' },
];
const projectTitles = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

beforeEach(async () => { await i18n.changeLanguage('en'); });

afterEach(async () => {
  cleanup();
  await i18n.changeLanguage('en');
  document.body.style.overflow = '';
});

test.each(supportedLanguages.map(({ value }) => value))('%s preserves the showcase order, existing projects and source visibility', async (language) => {
  await i18n.changeLanguage(language);
  render(<Projects />);

  expect(projectTitles()).toEqual(expectedProjects.map(({ title }) => title));
  expect(screen.getByRole('group', { name: i18n.t('projects.title') }).querySelectorAll('button')).toHaveLength(3);
  const items = i18n.t('projects.items', { returnObjects: true });
  expect(items.map(({ id, title }) => ({ id, title }))).toEqual(expectedProjects.map(({ id, title }) => ({ id, title })));
  const primary = document.querySelector('#projects article');
  expect(primary).toHaveClass('work-featured');
  expect(within(primary).getByRole('heading', { name: 'InvoiceFlow UI' })).toBeVisible();
  for (const item of items) expect(item.screenshotAlt).toEqual(expect.stringContaining(item.title));

  for (const project of expectedProjects) {
    const article = screen.getByRole('heading', { level: 3, name: project.title }).closest('article');
    expect(within(article).getByRole('button', { name: `${i18n.t('projects.viewDetails')}: ${project.title}` })).toBeEnabled();
    const destination = within(article).getByRole('link', { name: `${i18n.t('projects.liveDemo')} — ${project.title}` });
    expect(destination).toHaveAttribute('href', project.liveUrl);
    const links = within(article).getAllByRole('link');
    expect(within(article).getByRole('link', { name: project.title })).toHaveAttribute('href',
      import.meta.env.BASE_URL + (language === 'en' ? '' : language + '/') + 'projects/' + project.id + '/');
    for (const link of links.filter((link) => link.getAttribute('href').startsWith('https://'))) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.rel.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    }
    if (project.id === 'shree-krishna-nasta-house') {
      expect(links).toHaveLength(3);
      expect(within(article).getByRole('link', { name: `${i18n.t('projects.github')} — ${project.title}` })).toHaveAttribute('href', 'https://github.com/bhavik1094/shreekrishnanastahouse');
    } else {
      expect(links).toHaveLength(2);
      expect(within(article).queryByRole('link', { name: `${i18n.t('projects.github')} — ${project.title}` })).not.toBeInTheDocument();
    }
  }

  expect(document.getElementById('projects')).not.toHaveTextContent(/AI TaskFlow|API Portal|Finance Portal|Employee Management/i);
});

test('dashboard and website filters show the correct sets and restore the complete lineup', async () => {
  render(<Projects />);
  const filters = [
    { key: 'filterDashboards', titles: ['InvoiceFlow UI', 'Invoxa', 'Aurelia Admin'] },
    { key: 'filterWebsites', titles: ['Luxora E-commerce', 'Adhyashakti Solar', 'Shree Krishna Nasta House', 'SmartGadgets'] },
    { key: 'filterAll', titles: expectedProjects.map(({ title }) => title) },
  ];
  for (const { key, titles } of filters) {
    await userEvent.click(screen.getByRole('button', { name: i18n.t(`projects.${key}`) }));
    await waitFor(() => expect(projectTitles()).toEqual(titles));
    expect(Array.from(document.querySelectorAll('.work-row-index'), el => el.textContent))
      .toEqual(titles.map((_, index) => String(index + 1).padStart(2, '0')));
    for (const filter of filters) {
      expect(screen.getByRole('button', { name: i18n.t(`projects.${filter.key}`) })).toHaveAttribute('aria-pressed', String(filter.key === key));
    }
  }
});

test('changing language preserves the selected website and its filter', async () => {
  render(<Projects />);
  await userEvent.click(screen.getByRole('button', { name: i18n.t('projects.filterWebsites') }));
  const trigger = screen.getByRole('button', { name: `${i18n.t('projects.viewDetails')}: Adhyashakti Solar` });
  trigger.focus();
  await userEvent.keyboard('{Enter}');

  await act(async () => { await i18n.changeLanguage('ja'); });

  const project = i18n.t('projects.items', { returnObjects: true }).find(({ id }) => id === 'adhyashakti-solar');
  const dialog = screen.getByRole('dialog', { name: 'Adhyashakti Solar' });
  expect(within(dialog).getByText(project.description)).toBeVisible();
  expect(within(dialog).getByRole('link', { name: new RegExp(i18n.t('projects.liveDemo')) })).toHaveAttribute('href', 'https://adhyashakti-solar.vercel.app/');
  expect(screen.getByRole('button', { name: i18n.t('projects.filterWebsites') })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
  expect(projectTitles()).toEqual(['Luxora E-commerce', 'Adhyashakti Solar', 'Shree Krishna Nasta House', 'SmartGadgets']);
});

test('only existing screenshot assets are requested, with editorial artwork for missing files', () => {
  render(<Projects />);
  const items = i18n.t('projects.items', { returnObjects: true });
  for (const { id, title } of expectedProjects) {
    const article = screen.getByRole('heading', { level: 3, name: title }).closest('article');
    const artwork = article.querySelector('.work-art');
    const stem = id === 'invoxa' ? 'invoxa-dashboard' : id;
    const imageFile = [`${stem}.webp`, `${stem}.svg`].find((filename) => existsSync(join(process.cwd(), 'public', 'images', 'projects', filename)));
    if (imageFile) {
      const screenshot = within(article).getByRole('img', { name: items.find((item) => item.id === id).screenshotAlt });
      expect(screenshot).toHaveAttribute('src', `${import.meta.env.BASE_URL}images/projects/${imageFile}`);
      expect(screenshot).toHaveAttribute('loading', id === 'invoiceflow-ui' ? 'eager' : 'lazy');
      expect(screenshot.closest('[aria-hidden="true"]')).toBeNull();
    } else {
      expect(within(article).queryByRole('img')).not.toBeInTheDocument();
      expect(artwork).toHaveAttribute('aria-hidden', 'true');
      const cover = artwork.querySelector('.work-cover');
      expect(cover).toHaveAttribute('alt', '');
      expect(cover).toHaveAttribute('src', `${import.meta.env.BASE_URL}media/covers/${id}.webp`);
      expect(existsSync(join(process.cwd(), 'public', 'media', 'covers', `${id}.webp`))).toBe(true);
      expect(artwork).toHaveTextContent(i18n.t('projects.decorativePreview'));
      fireEvent.error(cover);
      expect(artwork).toHaveTextContent(title);
    }
  }
});

test('InvoiceFlow displays all supplied badges and highlights and opens its complete case study from the keyboard', async () => {
  render(<Projects />);
  const project = i18n.t('projects.items', { returnObjects: true }).find(({ id }) => id === 'invoiceflow-ui');
  const technologies = ['React 19', 'Vite', 'JavaScript', 'Tailwind CSS', 'React Router', 'Zustand', 'React Hook Form', 'Zod', 'Recharts', 'AG Grid', 'Lucide React', 'Vitest'];
  const highlights = ['Premium SaaS design system', 'Invoice & Quote Builder', 'Customer Management', 'Products & Services', 'Payments & Expenses', 'Dashboard Analytics', 'Reports & Calendar', 'Light/Dark Theme', 'Responsive Design', '376+ Automated Tests'];
  expect(project.technologies).toEqual(technologies);
  expect(project.features).toEqual(highlights);
  const article = screen.getByRole('heading', { level: 3, name: 'InvoiceFlow UI' }).closest('article');
  expect(within(article).getByText(i18n.t('projects.featuredKicker'))).toBeVisible();
  expect(within(article).getByText('Premium React SaaS Dashboard')).toBeVisible();
  expect(within(article).getByText(project.description)).toHaveTextContent('realistic demo data');
  for (const text of [...technologies, ...highlights]) expect(within(article).getAllByText(text).length).toBeGreaterThan(0);
  const liveDemo = within(article).getByRole('link', { name: `${i18n.t('projects.liveDemo')} — InvoiceFlow UI` });
  await userEvent.click(liveDemo);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  const trigger = within(article).getByRole('button', { name: `${i18n.t('projects.viewDetails')}: InvoiceFlow UI` });
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  const dialog = screen.getByRole('dialog', { name: 'InvoiceFlow UI' });
  for (const key of ['overviewLabel', 'problemLabel', 'featuresLabel', 'implementationLabel', 'galleryLabel']) {
    expect(within(dialog).getByRole('heading', { name: i18n.t(`projects.${key}`) })).toBeVisible();
  }
  for (const text of [project.overview, project.problemSolved, ...project.implementation, ...technologies, ...highlights]) {
    expect(within(dialog).getAllByText(text).length).toBeGreaterThan(0);
  }
  const gallery = dialog.querySelector('.work-case-gallery');
  const views = within(gallery).getAllByRole('img');
  expect(views.map(image => image.src.split('/').pop())).toEqual([
    'invoiceflow-ui.webp', 'invoiceflow-ui-new-invoice.webp', 'invoiceflow-ui-invoice-preview.webp',
    'invoiceflow-ui-customers.webp', 'invoiceflow-ui-reports.webp', 'invoiceflow-ui-mobile-dashboard.webp',
  ]);
  expect(new Set(views.map(image => image.alt)).size).toBe(6);
  expect(within(gallery).getAllByRole('link').map(link => link.href)).toEqual(views.map(image => image.src));
  expect(within(dialog).queryByText(i18n.t('projects.galleryPending'))).not.toBeInTheDocument();
  expect(within(dialog).getByRole('link', { name: /Live Demo/ })).toHaveAttribute('href', 'https://invoiceflow-ui.vercel.app/');
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
});

test('Luxora presents the supplied storefront features, technologies and demo scope with an accessible case study', async () => {
  render(<Projects />);
  const project = i18n.t('projects.items', { returnObjects: true }).find(({ id }) => id === 'luxora-ecommerce');
  const technologies = ['React 19', 'Vite', 'JavaScript (JSX)', 'Tailwind CSS', 'React Router', 'Zustand', 'React Hook Form', 'Zod', 'Lucide React', 'date-fns', 'Vitest'];
  const features = ['Premium Storefront UI', 'Product Catalog', 'Product Details', 'Search & Filters', 'Wishlist', 'Shopping Cart', 'Checkout Flow', 'Responsive Design', 'Light & Dark Mode', 'Reusable Components', 'Demo Data'];
  const description = 'Luxora is a premium React e-commerce storefront built with React and Vite. It features a modern shopping experience with product browsing, advanced search and filtering, wishlist, shopping cart, checkout flow and beautifully designed product pages using realistic demo data.';
  expect(project.technologies).toEqual(technologies);
  expect(project.features).toEqual(features);
  expect(project.description).toBe(description);
  expect(project.categoryLabel).toBe('Premium React E-commerce Storefront');

  const article = screen.getByRole('heading', { level: 3, name: 'Luxora E-commerce' }).closest('article');
  expect(within(article).getByText(i18n.t('projects.featuredKicker'))).toBeVisible();
  expect(within(article).getByText(project.categoryLabel)).toBeVisible();
  expect(within(article).getByText(description)).toBeVisible();
  expect(Array.from(article.querySelectorAll('.work-tech li'), (item) => item.textContent)).toEqual(technologies);
  expect(Array.from(article.querySelectorAll('.work-highlights li'), (item) => item.textContent)).toEqual(features);
  expect(within(article).queryByRole('link', { name: `${i18n.t('projects.github')} — Luxora E-commerce` })).not.toBeInTheDocument();
  const liveDemo = within(article).getByRole('link', { name: `${i18n.t('projects.liveDemo')} — Luxora E-commerce` });
  expect(liveDemo).toHaveAttribute('href', 'https://luxora-ecommerce-template.vercel.app/');
  expect(liveDemo).toHaveAttribute('target', '_blank');
  expect(liveDemo.rel.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
  await userEvent.click(liveDemo);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  const trigger = within(article).getByRole('button', { name: `${i18n.t('projects.viewDetails')}: Luxora E-commerce` });
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  const dialog = screen.getByRole('dialog', { name: 'Luxora E-commerce' });
  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(within(dialog).getByRole('button', { name: i18n.t('projects.closeDetails') })).toHaveFocus();
  expect(within(dialog).getByText(description)).toBeVisible();
  expect(within(dialog).getByText(project.categoryLabel)).toBeVisible();
  expect(Array.from(dialog.querySelectorAll('.work-tech li'), (item) => item.textContent)).toEqual(technologies);
  expect(Array.from(dialog.querySelectorAll('.work-highlights li'), (item) => item.textContent)).toEqual(features);
  expect(within(dialog).getByRole('link', { name: liveDemo.textContent })).toHaveAttribute('href', liveDemo.getAttribute('href'));
  const gallery = within(dialog.querySelector('.work-case-gallery'));
  const images = gallery.getAllByRole('img');
  expect(images.map(image => image.src.split('/').pop())).toEqual(
    ['', '-collection', '-product-detail', '-cart-drawer', '-checkout', '-mobile-home', '-mobile-product']
      .map(suffix => 'luxora-ecommerce' + suffix + '.webp')
  );
  expect(new Set(images.map(image => image.alt)).size).toBe(7);
  expect(gallery.getAllByRole('link').map(link => link.href)).toEqual(images.map(image => image.src));
  expect(within(dialog).queryByText(i18n.t('projects.galleryPending'))).not.toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
});

test('SmartGadgets pairs the storefront with its mobile view and opens eight originals in order', async () => {
  render(<Projects />);
  const card = screen.getByRole('heading', { name: 'SmartGadgets' }).closest('article');
  const phone = card.querySelector('.gadgets-mobileHome img');
  expect(phone.src).toContain('smartgadgets-mobile-home.webp');
  expect(card.querySelectorAll('.gadgets-frame')).toHaveLength(2);
  const trigger = within(card).getByRole('button');
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  const gallery = screen.getByRole('dialog', { name: 'SmartGadgets' }).querySelector('.work-case-gallery');
  const images = within(gallery).getAllByRole('img');
  const links = within(gallery).getAllByRole('link');
  expect(links.map(link => link.href.split('/').pop())).toEqual(
    ['', '-featured', '-smartphones', '-product', '-accessories', '-contact', '-mobile-home', '-mobile-product']
      .map(suffix => 'smartgadgets' + suffix + '.webp'));
  expect(new Set(images.map(image => image.alt)).size).toBe(8);
  images.forEach((image, index) => {
    expect(image.src).toBe(links[index].href);
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image.srcset).not.toContain('undefined');
    expect(image.srcset).not.toContain('/images/projects/smartgadgets');
  });
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(trigger).toHaveFocus());
  fireEvent.error(phone);
  expect(card.querySelectorAll('.gadgets-frame')).toHaveLength(1);
  fireEvent.error(card.querySelector('.gadgets-home img'));
  expect(card.querySelector('.work-art-name')).toHaveTextContent('SmartGadgets');
});

test('Nasta uses the menu photography on compact screens and links its five full-size originals', async () => {
  render(<Projects />);
  const card = screen.getByRole('heading', { name: 'Shree Krishna Nasta House', level: 3 }).closest('article');
  const detail = card.querySelector('.nasta-proof img');
  expect(detail.src).toContain('nasta-menu-detail');
  expect(card.querySelector('.nasta-folio')).toBeNull();
  const trigger = within(card).getByRole('button');
  await userEvent.click(trigger);
  const gallery = screen.getByRole('dialog').querySelector('.work-case-gallery');
  const views = within(gallery).getAllByRole('img');
  expect(new Set(views.map(image => image.alt)).size).toBe(5);
  expect(views.map(image => image.src.split('/').pop())).toEqual(
    ['', '-menu', '-party-menu', '-story', '-packaging'].map(suffix => 'shree-krishna-nasta-house' + suffix + '.webp'));
  expect(within(gallery).getAllByRole('link').map(link => link.href)).toEqual(views.map(image => image.src));
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(trigger).toHaveFocus());
  fireEvent.error(detail);
  expect(card.querySelector('.nasta-proof')).toBeNull();
  fireEvent.error(card.querySelector('.nasta-home img'));
  expect(card.querySelector('.work-art-name')).toHaveTextContent('Shree Krishna Nasta House');
});

test('Solar pairs the homepage with its handset viewport and offers all eight original captures', async () => {
  render(<Projects />);
  const card = screen.getByRole('heading', { name: 'Adhyashakti Solar', level: 3 }).closest('article');
  expect(card.querySelectorAll('.solar-device')).toHaveLength(2);
  const phone = card.querySelector('.solar-mobile img');
  expect(phone.src).toContain('solar-handset');
  expect(phone).toHaveAttribute('width', '273');
  await userEvent.click(within(card).getByRole('button'));
  const gallery = screen.getByRole('dialog').querySelector('.work-case-gallery');
  const links = within(gallery).getAllByRole('link').map(link => link.href.split('/').pop());
  expect(links).toEqual(['','-systems','-comparison','-about','-site-assessment','-rooftop-guide','-quote-checklist','-mobile-home']
    .map(suffix => 'adhyashakti-solar' + suffix + '.webp'));
  const images = within(gallery).getAllByRole('img');
  expect(new Set(images.map(img => img.alt)).size).toBe(8);
  expect(images[7]).toHaveAttribute('width', '487');
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  fireEvent.error(phone);
  expect(card.querySelectorAll('.solar-device')).toHaveLength(1);
  fireEvent.error(card.querySelector('.solar-home img'));
  expect(card.querySelector('.work-art-name')).toHaveTextContent('Adhyashakti Solar');
});

test('Aurelia shows a compact dashboard and links all three case-study screens in order', async () => {
  render(<Projects />);
  const card = screen.getByRole('heading', { name: 'Aurelia Admin', level: 3 }).closest('article');
  expect(card.querySelectorAll('.aurelia-monitor')).toHaveLength(1);
  const trigger = within(card).getByRole('button');
  await userEvent.click(trigger);
  const gallery = screen.getByRole('dialog').querySelector('.work-case-gallery');
  expect(within(gallery).getAllByRole('link').map(link => link.href.split('/').pop())).toEqual([
    'aurelia-admin.webp', 'aurelia-admin-users.webp', 'aurelia-admin-orders.webp',
  ]);
  const descriptions = within(gallery).getAllByRole('img').map(image => image.alt);
  expect(new Set(descriptions).size).toBe(3);
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  fireEvent.error(card.querySelector('.aurelia-dashboard img'));
  expect(card.querySelector('.work-art-name')).toHaveTextContent('Aurelia Admin');
});

test('Invoxa serves a compact monitor and phone, five accessible originals, and a local failure fallback', async () => {
  render(<Projects />);
  const card = screen.getByRole('heading', { name: 'Invoxa', level: 3 }).closest('article');
  expect(card.querySelectorAll('.invoxa-layer')).toHaveLength(2);
  await userEvent.click(within(card).getByRole('button'));
  const gallery = screen.getByRole('dialog').querySelector('.work-case-gallery');
  const views = within(gallery).getAllByRole('img');
  expect(views.map(image => image.src.split('/').pop())).toEqual(
    ['dashboard', 'products-services', 'clients', 'settings', 'mobile-dashboard'].map(view => 'invoxa-' + view + '.webp'));
  expect(new Set(views.map(image => image.alt)).size).toBe(5);
  expect(within(gallery).getAllByRole('link').map(link => link.href)).toEqual(views.map(image => image.src));
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  fireEvent.error(card.querySelector('.invoxa-mobile img'));
  expect(card.querySelectorAll('.invoxa-layer')).toHaveLength(1);
  fireEvent.error(card.querySelector('.invoxa-dashboard img'));
  expect(card.querySelector('.work-art')).toHaveTextContent('Invoxa');
});

test('the primary scene loads the dashboard first and tolerates missing support and hero images', () => {
  render(<Projects />);
  const primary = document.querySelector('.work-featured');
  expect(within(primary).getByRole('heading', { name: 'InvoiceFlow UI' })).toBeVisible();
  const dashboard = primary.querySelector('.invoice-dashboard img');
  expect(dashboard).toHaveAttribute('loading', 'eager');
  expect(primary.querySelectorAll('.invoice-layer')).toHaveLength(6);
  fireEvent.error(primary.querySelector('.invoice-customers img'));
  expect(primary.querySelectorAll('.invoice-layer')).toHaveLength(5);
  expect(dashboard).toBeVisible();
  fireEvent.error(dashboard);
  expect(primary.querySelector('.work-art')).toHaveTextContent('InvoiceFlow UI');
  const featuredCards = Array.from(document.querySelectorAll('.work-card')).filter((card) => within(card).queryByText(i18n.t('projects.featuredKicker')));
  expect(featuredCards.map((card) => within(card).getByRole('heading', { level: 3 }).textContent)).toEqual(['Luxora E-commerce', 'Invoxa', 'Aurelia Admin', 'SmartGadgets']);
});

test.each([false, true])('an authentic screenshot has descriptive alt text and falls back safely on failure (featured: %s)', (featured) => {
  const project = {
    id: 'invoxa', title: 'Invoxa', tone: 'sage', technologies: ['React', 'TypeScript'],
    imageUrl: '/Portfolio/images/projects/invoxa.webp', screenshotAlt: 'Invoxa invoice dashboard',
  };
  const { container } = render(<ProjectArtwork project={project} number={2} featured={featured} />);
  const screenshot = screen.getByRole('img', { name: project.screenshotAlt });
  expect(screenshot).toHaveAttribute('src', project.imageUrl);
  expect(screenshot).toHaveAttribute('loading', featured ? 'eager' : 'lazy');
  expect(screenshot).toHaveAttribute('decoding', 'async');
  expect(screenshot).toHaveClass('work-art-image');
  expect(container.querySelector('.work-art')).not.toHaveAttribute('aria-hidden', 'true');

  fireEvent.error(screenshot);

  expect(screen.queryByRole('img')).not.toBeInTheDocument();
  expect(container.querySelector('.work-art')).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelector('.work-art')).toHaveTextContent(project.title);
  expect(container.querySelector('.work-art')).toHaveTextContent('React');
});
