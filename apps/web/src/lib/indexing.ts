export function isIndexable(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === 'true'
}
