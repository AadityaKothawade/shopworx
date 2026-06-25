import moment from 'moment';

export const toFiniteNumber = (value) => {
  const parsedValue = Number.parseFloat(value);

  return Number.isFinite(parsedValue) ? parsedValue : null;
};

export const toTimestamp = (value) => {
  const numericValue = toFiniteNumber(value);

  if (numericValue !== null) {
    return numericValue;
  }

  const parsedMoment = moment(value);
  return parsedMoment.isValid() ? parsedMoment.valueOf() : null;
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

export const getFirstFiniteTimestamp = (...values) => {
  const found = values
    .map((value) => toTimestamp(value))
    .find((value) => value !== null && value > 0);

  return found === undefined ? null : found;
};
