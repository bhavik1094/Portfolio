// These complete editorial lists contain literal copy. Reading the resource once
// avoids running every project feature, technology and paragraph through i18next.
export function readContentList(i18n, key) {
  const list = i18n.getResource(i18n.resolvedLanguage, 'common', key);
  return list ?? i18n.t(key, { returnObjects: true });
}
