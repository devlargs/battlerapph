import { HttpException, HttpStatus } from '@nestjs/common';
import { Model } from 'mongoose';

export const createUniqueDocument = async <T, U>(
  model: Model<T>,
  input: U,
  key: string,
) => {
  const normalizedName = input[key].trim().toLowerCase();

  const isExisting = await (model as any).findOne({
    [key]: { $regex: `^${normalizedName}$`, $options: 'i' },
  });

  if (isExisting) {
    throw new HttpException(
      `${key}:${input[key]} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
    );
  }
  const response = new model(input);

  return response.save();
};
