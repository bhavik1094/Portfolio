import { resolveProjectAssets } from './components/projectAssets';

const path = (name) => '/public/images/projects/' + name;

test('resolves a landscape preview, additional screenshots and portrait shots under the deployment base', () => {
  const filenames = [
    'invoiceflow-ui-mobile-02.png', 'invoiceflow-ui-mobile-01.webp', 'invoiceflow-ui.svg',
    'invoiceflow-ui-02.png', 'invoiceflow-ui-desktop.webp', 'invoiceflow-ui.webp',
    'invoiceflow-ui.avif', 'invoiceflow-ui-02.webp', 'invoiceflow-ui2.webp',
  ];
  const shots = resolveProjectAssets('invoiceflow-ui', filenames.map(path), '/Portfolio/');
  expect(shots.map(({ filename }) => filename)).toEqual([
    'invoiceflow-ui.avif', 'invoiceflow-ui-desktop.webp', 'invoiceflow-ui-02.webp',
    'invoiceflow-ui-mobile-01.webp', 'invoiceflow-ui-mobile-02.png',
  ]);
  expect(shots.filter(({ mobile }) => mobile)).toHaveLength(2);
  expect(shots.every(({ decorative }) => !decorative)).toBe(true);
  expect(shots[0].src).toBe('/Portfolio/images/projects/invoiceflow-ui.avif');
});

test('serves existing decorative artwork until a real photo is available and emits no missing URLs', () => {
  expect(resolveProjectAssets('invoxa', [path('invoiceflow-ui.png')], '/')).toEqual([]);
  const artwork = resolveProjectAssets('luxora-ecommerce', [path('luxora-ecommerce.svg')], '/');
  expect(artwork[0]).toMatchObject({ decorative: true, src: '/images/projects/luxora-ecommerce.svg' });
  const portrait = resolveProjectAssets('luxora-ecommerce', [
    path('luxora-ecommerce.svg'), path('luxora-ecommerce-phone.webp'),
  ], '/');
  expect(portrait).toHaveLength(1);
  expect(portrait[0]).toMatchObject({ mobile: true, decorative: false });
});
