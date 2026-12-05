export function isMaintenanceMode(value: string | undefined): boolean {
  return value?.trim().toLowerCase() !== 'false'
}
