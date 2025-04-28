export const validateFloat = (value: null | undefined | number) => {
  if (!value) {
    return undefined;
  }

  const floatValue = +value;

  if (isNaN(floatValue) || !isFinite(floatValue)) {
    return 'Please enter a valid number';
  }

  return undefined;
};
