import { toFiniteNumber } from './number.util';

const normalizeValue = (value) => `${value ?? ''}`
  .trim()
  .toLowerCase()
  .replace(/[\s_-]/g, '');

const getFirstDefinedFieldValue = (record, fields = [], fallback = null) => {
  const foundField = fields.find((field) => {
    const value = record?.[field];

    return value !== undefined && value !== null && `${value}`.trim() !== '';
  });

  return foundField ? record?.[foundField] : fallback;
};

const filterByMachineName = (records = [], machineName = '') => {
  if (!machineName) {
    return records;
  }

  const hasMachineNameColumn = records.some((record) => (
    record?.machinename !== undefined
    && record?.machinename !== null
    && `${record.machinename}`.trim() !== ''
  ));

  if (!hasMachineNameColumn) {
    return records;
  }

  const normalizedMachineName = normalizeValue(machineName);

  return records.filter((record) => (
    normalizeValue(record?.machinename) === normalizedMachineName
  ));
};

export const buildParetoData = (records = [], options = {}) => {
  const {
    machineName = '',
    categoryFields = ['reason'],
    valueFields = ['value'],
    valueMultiplier = 1,
  } = options;

  const filteredRecords = filterByMachineName(records, machineName);

  const aggregated = filteredRecords.reduce((allCategories, record) => {
    const categoryValue = getFirstDefinedFieldValue(record, categoryFields, 'Unknown');
    const category = `${categoryValue || 'Unknown'}`.trim() || 'Unknown';
    const numericValue = toFiniteNumber(
      getFirstDefinedFieldValue(record, valueFields, 0),
    );
    const value = numericValue === null ? 0 : numericValue * valueMultiplier;

    return {
      ...allCategories,
      [category]: (allCategories[category] || 0) + value,
    };
  }, {});

  const sortedCategories = Object.entries(aggregated)
    .sort(([, leftValue], [, rightValue]) => rightValue - leftValue);

  const total = sortedCategories.reduce((sum, [, value]) => sum + value, 0);
  let cumulative = 0;

  return sortedCategories.map(([category, value]) => {
    cumulative += value;

    return {
      category,
      value,
      cumulative: total > 0 ? (cumulative / total) * 100 : 0,
    };
  });
};

export const getDowntimeParetoConfig = () => ({
  categoryFields: ['department', 'reason', 'downreason'],
  valueFields: ['totaldowntimeinmins', 'downtimeinmin', 'downtimeinmins'],
  valueMultiplier: 1 / 60,
});

export const getScrapParetoConfig = () => ({
  categoryFields: ['rejreason', 'reason', 'rejectionreason', 'scrapreason'],
  valueFields: ['rejectionqty', 'rejected', 'totalrejection'],
  valueMultiplier: 1,
});
