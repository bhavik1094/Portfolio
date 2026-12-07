// Owner-confirmed scores, shared by React and the static pages for every locale.
const confirmedScores = { mca: '7.5 / 10', bca: '8.14 / 10' };

export function withAcademicScores(items) {
  return items.map(item => ({ ...item, cgpa: confirmedScores[item.id] }));
}
