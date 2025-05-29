/**
 * Compares two objects and returns an object containing only the fields that have changed.
 * Uses JSON.stringify for deep comparison of values.
 *
 * @template T - The type of the objects being compared
 * @param currentValues - The current values to compare
 * @param initialValues - The initial values to compare against
 * @returns An object containing only the changed fields
 */
export function getChangedFields<T extends Record<string, any>>(
  currentValues: T,
  initialValues: T
): Partial<T> {
  const changedFields: Partial<T> = {};

  Object.keys(currentValues).forEach((key) => {
    const typedKey = key as keyof T;
    if (JSON.stringify(currentValues[typedKey]) !== JSON.stringify(initialValues[typedKey])) {
      changedFields[typedKey] = currentValues[typedKey];
    }
  });

  return changedFields;
}
