export const validateNotAllowed = (value: string | undefined | null) => {
    if (!value || value.trim() === '') {
        return 'This field is required';
    }

    if (value.trim().toLowerCase() === 'n/a') {
        return undefined;
    }

    return undefined;
};
