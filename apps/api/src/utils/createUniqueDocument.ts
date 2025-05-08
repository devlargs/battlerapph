import { HttpException, HttpStatus } from '@nestjs/common';
import { generateSlug } from 'largs-utils';
import { ClientSession, Model } from 'mongoose';

export const createUniqueDocument = async <T, U>(
  model: Model<T>,
  input: U,
  key: string,
  session?: ClientSession,
) => {
  const normalizedName = input[key].trim().toLowerCase();

  const isExisting = await (model as any)
    .findOne({
      [key]: { $regex: `^${normalizedName}$`, $options: 'i' },
    })
    .session(session);

  if (isExisting) {
    throw new HttpException(
      `${input[key]} is already existing`,
      HttpStatus.EXPECTATION_FAILED,
    );
  }

  const response = new model({
    ...input,
    slug: generateSlug(input[key]),
  });

  return response.save({ session });
};
