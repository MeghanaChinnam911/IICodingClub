export const BATCH_CONFIG = {
  1: {
    batch: 1,
    name: 'Batch 1',
    sections: [1, 2, 4, 8, 14, 15, 17],
    totalTargetStudents: 116,
  },
  2: {
    batch: 2,
    name: 'Batch 2',
    sections: [3, 6, 7, 11, 18],
    totalTargetStudents: 83,
  },
  3: {
    batch: 3,
    name: 'Batch 3',
    sections: [5, 9, 10, 12, 13, 16],
    totalTargetStudents: 126,
  },
};

export const ALL_SECTIONS = Array.from({ length: 18 }, (_, i) => i + 1);

export function getBatchForSection(section) {
  const sec = Number(section);
  for (const [batchNum, cfg] of Object.entries(BATCH_CONFIG)) {
    if (cfg.sections.includes(sec)) {
      return Number(batchNum);
    }
  }
  return null;
}
