import { MOCK_IDS } from '../constants.mock';

export const MOCK_JUDGE = {
  _id: MOCK_IDS.JUDGE_ID || 'jdg_judge123',
  name: 'Professional Judge',
  slug: 'professional-judge',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

export const MOCK_JUDGE_2 = {
  _id: 'jdg_judge456',
  name: 'Expert Judge',
  slug: 'expert-judge',
  createdAt: new Date('2024-01-02'),
  updatedAt: new Date('2024-01-02'),
};

export const MOCK_JUDGE_MODEL = jest.fn().mockImplementation(() => ({
  save: jest.fn().mockResolvedValue(MOCK_JUDGE),
})) as any;

MOCK_JUDGE_MODEL.findById = jest.fn();
MOCK_JUDGE_MODEL.findByIdAndUpdate = jest.fn();
MOCK_JUDGE_MODEL.find = jest.fn();
MOCK_JUDGE_MODEL.countDocuments = jest.fn();

MOCK_JUDGE_MODEL.findById.mockImplementation(
  (id: string, select?: string[]) => ({
    select: () => ({
      exec: async () => {
        if (id === MOCK_JUDGE._id) {
          if (select && select.length > 0) {
            return {
              ...MOCK_JUDGE,
              ...select.reduce(
                (acc, field) => ({ ...acc, [field]: MOCK_JUDGE[field] }),
                {},
              ),
            };
          }
          return MOCK_JUDGE;
        }
        return null;
      },
    }),
  }),
);

MOCK_JUDGE_MODEL.findByIdAndUpdate.mockResolvedValue(MOCK_JUDGE);

MOCK_JUDGE_MODEL.find.mockImplementation(() => ({
  exec: async () => [MOCK_JUDGE, MOCK_JUDGE_2],
}));

MOCK_JUDGE_MODEL.countDocuments.mockResolvedValue(2);
