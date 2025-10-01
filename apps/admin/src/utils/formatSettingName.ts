export function formatSettingName(macroCaseName: string): string {
    return macroCaseName
        .toLowerCase()
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}
