import {
  CreateJudgeInput,
  JudgeFilterInput,
  UpdateJudgeInput,
} from '../../modules/judge/judge.input';
import { MOCK_IDS } from '../constants.mock';

export const MOCK_CREATE_JUDGE_INPUT: CreateJudgeInput = {
  name: 'Professional Judge',
};

export const MOCK_UPDATE_JUDGE_INPUT: UpdateJudgeInput = {
  name: 'Updated Judge Name',
  updatedBy: MOCK_IDS.USER_ID,
};

export const MOCK_JUDGE_FILTER_INPUT: JudgeFilterInput = {
  page: 1,
  limit: 10,
  sortBy: 'name',
  sortOrder: 'asc',
};
