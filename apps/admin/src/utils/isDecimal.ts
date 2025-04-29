export const isDecimal = (value: string) => {
  return /^-?\d*\.?\d*$/.test(value);
};
