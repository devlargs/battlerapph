import { HttpException, HttpStatus } from '@nestjs/common';
import { generateSlug } from 'largs-utils';
import { ClientSession, Model } from 'mongoose';
import { ResourceCreationError } from 'src/types/errors';

export const createUniqueDocument = async <T, U extends { [key: string]: any }>(
  model: Model<T>,
  input: U,
  key: string,
  cleanupCallback?: () => Promise<void>,
  session?: ClientSession,
) => {
  try {
    const normalizedName = input[key].trim().toLowerCase();

    const isExisting = await (model as any)
      .findOne({
        [key]: { $regex: `^${normalizedName}$`, $options: 'i' },
      })
      .session(session);

    if (isExisting) {
      await cleanupCallback?.();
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
  } catch (error) {
    await cleanupCallback?.();
    throw new ResourceCreationError(error.message);
  }
};
