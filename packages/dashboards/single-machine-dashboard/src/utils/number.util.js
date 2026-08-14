export const toFiniteNumber = (value) => {
  const parsedValue = Number.parseFloat(value);

  return Number.isFinite(parsedValue) ? parsedValue : null;
};

export const getFirstDefinedValue = (...values) => {
  const found = values.find((value) => value !== undefined && value !== null);
  return found === undefined ? 0 : found;
};

export const toNumberOrZero = (value) => {
  const parsedValue = toFiniteNumber(value);

  return parsedValue === null ? 0 : parsedValue;
};

export const getFirstPositiveNumber = (...values) => {
  const found = values
    .map((value) => toFiniteNumber(value))
    .find((value) => value !== null && value > 0);

  return found === undefined ? 0 : found;
};
