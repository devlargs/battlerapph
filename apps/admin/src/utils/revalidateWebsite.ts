export const revalidateWebsite = async (path: string): Promise<void> => {
    try {
        const apiUrl = import.meta.env.VITE_WEBSITE_REVALIDATE_URL;
        const secret = import.meta.env.VITE_WEBSITE_REVALIDATE_SECRET;

        if (!apiUrl || !secret) return;

        const url = `${apiUrl}?secret=${secret}&path=${path}`;

        await fetch(url, { method: 'POST' });
    } catch {
    }
};

