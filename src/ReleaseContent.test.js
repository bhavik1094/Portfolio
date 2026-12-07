import { expect, test } from 'vitest';
import i18n, { supportedLanguages } from './i18n';
import { withAcademicScores } from './academicRecords.mjs';
import { readContentList } from './readContentList';

test('editorial lists match translated copy and scores follow degree IDs in every language', async () => {
  try {
    for (const { value } of supportedLanguages) {
      await i18n.changeLanguage(value);
      for (const key of ['projects.items', 'skills.groups', 'experience.roles', 'process.steps']) {
        expect(readContentList(i18n, key)).toEqual(i18n.t(key, { returnObjects: true }));
      }
      const degrees = i18n.getResource(value, 'common', 'education.items');
      expect(degrees.map(degree => degree.id).sort()).toEqual(['bca', 'mca']);
      expect(degrees.every(degree => !Object.hasOwn(degree, 'cgpa'))).toBe(true);
      for (const degree of withAcademicScores(degrees)) {
        expect(degree.cgpa).toBe(degree.id === 'mca' ? '7.5 / 10' : '8.14 / 10');
      }
    }
  } finally {
    await i18n.changeLanguage('en');
  }
});
