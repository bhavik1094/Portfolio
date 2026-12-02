import React from 'react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n, { supportedLanguages } from './i18n';
import Projects, { ProjectArtwork } from './components/Projects';

const expectedProjects = [
  { id: 'dineflow-pos', title: 'DineFlow POS' },
  { id: 'invoiceflow-ui', title: 'InvoiceFlow UI', liveUrl: 'https://invoiceflow-ui.vercel.app/' },
  { id: 'luxora-ecommerce', title: 'Luxora E-commerce', liveUrl: 'https://luxora-ecommerce-template.vercel.app/' },
  { id: 'invoxa', title: 'Invoxa', liveUrl: 'https://invoxa-beige.vercel.app/' },
  { id: 'aurelia-admin', title: 'Aurelia Admin', liveUrl: 'https://aurelia-admin-five.vercel.app/' },
  { id: 'adhyashakti-solar', title: 'Adhyashakti Solar', liveUrl: 'https://adhyashakti-solar.vercel.app/' },
  { id: 'shree-krishna-nasta-house', title: 'Shree Krishna Nasta House', liveUrl: 'https://www.shreekrishnanastahouse.com/' },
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
  const featured = i18n.t('projects.featured', { returnObjects: true });
  expect(featured.id).toBe('dineflow-pos');
  expect(featured.title).toBe(items[0].title);
  expect(featured.overview).toBe(items[0].description);
  expect(featured.technologies).toEqual(items[0].technologies);
  for (const item of items) expect(item.screenshotAlt).toEqual(expect.stringContaining(item.title));

  for (const project of expectedProjects) {
    const article = screen.getByRole('heading', { level: 3, name: project.title }).closest('article');
    expect(within(article).getByRole('button', { name: `${i18n.t('projects.viewDetails')}: ${project.title}` })).toBeEnabled();
    const destination = within(article).getByRole('link', { name: `${i18n.t(project.liveUrl ? 'projects.liveDemo' : 'projects.discussProject')} — ${project.title}` });
    expect(destination).toHaveAttribute('href', project.liveUrl || '#contact');
    const links = within(article).getAllByRole('link');
    for (const link of links.filter((link) => link.getAttribute('href').startsWith('https://'))) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.rel.split(/\s+/)).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    }
    if (project.id === 'shree-krishna-nasta-house') {
      expect(links).toHaveLength(2);
      expect(within(article).getByRole('link', { name: `${i18n.t('projects.github')} — ${project.title}` })).toHaveAttribute('href', 'https://github.com/bhavik1094');
    } else {
      expect(links).toHaveLength(1);
      expect(within(article).queryByRole('link', { name: `${i18n.t('projects.github')} — ${project.title}` })).not.toBeInTheDocument();
    }
  }

  expect(document.getElementById('projects')).not.toHaveTextContent(/AI TaskFlow|API Portal|Finance Portal|Employee Management/i);
});

test('dashboard and website filters show the correct sets and restore the complete lineup', async () => {
  render(<Projects />);
  const filters = [
    { key: 'filterDashboards', titles: ['DineFlow POS', 'InvoiceFlow UI', 'Invoxa', 'Aurelia Admin'] },
    { key: 'filterWebsites', titles: ['Luxora E-commerce', 'Adhyashakti Solar', 'Shree Krishna Nasta House'] },
    { key: 'filterAll', titles: expectedProjects.map(({ title }) => title) },
  ];
  for (const { key, titles } of filters) {
    await userEvent.click(screen.getByRole('button', { name: i18n.t(`projects.${key}`) }));
    await waitFor(() => expect(projectTitles()).toEqual(titles));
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
  expect(within(dialog).getByRole('link')).toHaveAttribute('href', 'https://adhyashakti-solar.vercel.app/');
  expect(screen.getByRole('button', { name: i18n.t('projects.filterWebsites') })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
  expect(projectTitles()).toEqual(['Luxora E-commerce', 'Adhyashakti Solar', 'Shree Krishna Nasta House']);
});

test('only existing screenshot assets are requested, with editorial artwork for missing files', () => {
  render(<Projects />);
  const items = i18n.t('projects.items', { returnObjects: true });
  for (const { id, title } of expectedProjects) {
    const article = screen.getByRole('heading', { level: 3, name: title }).closest('article');
    const artwork = article.querySelector('.work-art');
    const imageFile = [`${id}.webp`, `${id}.svg`].find((filename) => existsSync(join(process.cwd(), 'public', 'images', 'projects', filename)));
    if (imageFile) {
      const screenshot = within(article).getByRole('img', { name: items.find((item) => item.id === id).screenshotAlt });
      expect(screenshot).toHaveAttribute('src', `${import.meta.env.BASE_URL}images/projects/${imageFile}`);
      expect(screenshot).toHaveAttribute('loading', id === 'dineflow-pos' ? 'eager' : 'lazy');
      expect(artwork).not.toHaveAttribute('aria-hidden', 'true');
    } else {
      expect(within(article).queryByRole('img')).not.toBeInTheDocument();
      expect(artwork).toHaveAttribute('aria-hidden', 'true');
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
  if (!['webp', 'svg'].some((extension) => existsSync(join(process.cwd(), `public/images/projects/invoiceflow-ui.${extension}`)))) {
    expect(within(dialog).getByText(i18n.t('projects.galleryPending'))).toBeVisible();
  }
  expect(within(dialog).getAllByRole('link')).toHaveLength(1);
  expect(within(dialog).getByRole('link')).toHaveAttribute('href', 'https://invoiceflow-ui.vercel.app/');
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
  expect(within(dialog).getAllByRole('link')).toHaveLength(1);
  expect(within(dialog).getByRole('link')).toHaveAttribute('href', liveDemo.getAttribute('href'));
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
});

test('DineFlow remains the primary full-stack showcase and its contact fallback closes the dialog', async () => {
  render(<Projects />);
  const primary = document.querySelector('.work-featured');
  expect(within(primary).getByRole('heading', { name: 'DineFlow POS' })).toBeVisible();
  expect(within(primary).getAllByText('ASP.NET Core').length).toBeGreaterThan(0);
  const featuredCards = Array.from(document.querySelectorAll('.work-card')).filter((card) => within(card).queryByText(i18n.t('projects.featuredKicker')));
  expect(featuredCards.map((card) => within(card).getByRole('heading', { level: 3 }).textContent)).toEqual(['InvoiceFlow UI', 'Luxora E-commerce', 'Invoxa', 'Aurelia Admin']);
  await userEvent.click(within(primary).getByRole('button'));
  const dialog = screen.getByRole('dialog', { name: 'DineFlow POS' });
  const discuss = within(dialog).getByRole('link', { name: `${i18n.t('projects.discussProject')} — DineFlow POS` });
  expect(discuss).toHaveAttribute('href', '#contact');
  await userEvent.click(discuss);
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

test.each([false, true])('an authentic screenshot has descriptive alt text and falls back safely on failure (featured: %s)', (featured) => {
  const project = {
    id: 'invoxa', title: 'Invoxa', tone: 'ink', technologies: ['React', 'TypeScript'],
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
