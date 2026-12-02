export const revalidateWebsite = async (paths: string[]): Promise<void> => {
    try {
        const validPaths = paths.filter(Boolean);

        if (validPaths.length === 0) return;

        const apiUrl = import.meta.env.VITE_WEBSITE_REVALIDATE_URL;
        const secret = import.meta.env.VITE_WEBSITE_REVALIDATE_SECRET;

        if (!apiUrl || !secret) return;

        await fetch(apiUrl, {
            method: 'POST',
            body: JSON.stringify({ paths: validPaths, secret }),
            headers: {
                'Content-Type': 'application/json',
            },
            signal: AbortSignal.timeout(5000),
        });
    } catch {
    }
};

