type PlainObject = Record<string, unknown>;

function toPlainObject(value: unknown): unknown {
  if (value == null || value instanceof Date) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => toPlainObject(item));
  }

  if (typeof value === 'object' && value !== null) {
    const documentLike = value as { toObject?: () => PlainObject };
    if (typeof documentLike.toObject === 'function') {
      return stripSensitiveUserFields(documentLike.toObject());
    }
  }

  return value;
}

export function stripSensitiveUserFields<T>(value: T): T {
  const plain = toPlainObject(value) as T;

  if (plain == null || typeof plain !== 'object') {
    return plain;
  }

  if (Array.isArray(plain)) {
    return plain.map((item) => stripSensitiveUserFields(item)) as T;
  }

  const result = { ...(plain as PlainObject) };

  if ('password' in result) {
    delete result.password;
  }

  for (const key of Object.keys(result)) {
    const nested = result[key];
    if (nested != null && typeof nested === 'object') {
      result[key] = stripSensitiveUserFields(nested);
    }
  }

  return result as T;
}
