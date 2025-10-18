export const revalidateWebsite = async (paths: string[]): Promise<void> => {
    try {
        const validPaths = paths.filter(Boolean);

        if (validPaths.length === 0) return;

        const apiUrl = import.meta.env.VITE_WEBSITE_REVALIDATE_URL;
        const secret = import.meta.env.VITE_WEBSITE_REVALIDATE_SECRET;

        if (!apiUrl || !secret) return;

        const pathsParam = validPaths.map(path => `paths=${encodeURIComponent(path)}`).join('&');
        const url = `${apiUrl}?secret=${secret}&${pathsParam}`;

        await fetch(url, { method: 'POST' });
    } catch {
    }
};

