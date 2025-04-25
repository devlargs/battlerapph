import { Model } from 'mongoose';

export const isDocumentUnique = async <T, U>(
  model: Model<T>,
  input: U,
  key: string,
): Promise<boolean> => {
  const normalizedName = input[key].trim().toLowerCase();

  const isExisting = await (model as any).findOne({
    [key]: { $regex: `^${normalizedName}$`, $options: 'i' },
  });

  return Boolean(isExisting);
};
