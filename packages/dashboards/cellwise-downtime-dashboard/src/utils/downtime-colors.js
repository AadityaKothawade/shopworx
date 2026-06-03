// C:\New_shopworx\shopworx\packages\dashboards\cellwise-downtime-dashboard\src
// \utils\downtime-colors.js

// 1. MODERN DARK-THEME PALETTE (Vibrant, distinct, but harmonious)
const DEFAULT_DEPARTMENT_COLORS = {
  prd: '#1976D2',
  'no reason': '#F57F17',
  ppm: '#7B1FA2',
  mnt: '#D32F2F',
  tlr: '#388E3C',
  str: '#0097A7',
  hr: '#E64A19',
  qad: '#C2185B',
  utl: '#303F9F',
  other: '#455A64',
};

const DEPARTMENT_ALIASES = {
  production: 'prd',
  quality: 'qad',
  tool: 'tlr',
  tooling: 'tlr',
  toolroom: 'tlr',
  maintenance: 'mnt',
  mixing: 'str',
  utility: 'utl',
  utilities: 'utl',
  'human resources': 'hr',
};

const FALLBACK_PALETTE = [
  '#1976D2', '#388E3C', '#F57F17', '#7B1FA2', '#D32F2F',
  '#0097A7', '#C2185B', '#AFB42B', '#E64A19', '#455A64',
];

const DEPARTMENT_FIELDS = [
  'department', 'departmentname', 'departmentName', 'department_name',
  'dept', 'deptname', 'deptName', 'dept_name',
];

const CATEGORY_FIELDS = [
  'category', 'categoryname', 'categoryName', 'category_name',
  'downtimecategory', 'downtimeCategory', 'downtime_category',
  'downtimecategoryname', 'downtimeCategoryName', 'downtime_category_name',
];

const REASON_TEXT_FIELDS = [
  'downtimereason', 'downtimeReason', 'reason', 'reasonname', 'reasonName', 'reason_name',
];

export const normalizeDepartmentCategory = (category) => (
  (category || 'other').toString().toLowerCase().trim().replace(/\s+/g, ' ')
);

const getCanonicalDepartmentCategory = (category) => {
  const normalizedCategory = normalizeDepartmentCategory(category);
  return DEPARTMENT_ALIASES[normalizedCategory] || normalizedCategory;
};

const formatDepartmentCategory = (category) => {
  const value = getCanonicalDepartmentCategory(category);
  if (value === 'no reason' || value === '-') return 'No Reason';
  return value.length <= 4 ? value.toUpperCase() : value;
};

const isValidValue = (value) => value && value !== '-';

const getFirstValue = (source = {}, fields = []) => (
  fields.map((field) => source[field]).find(isValidValue)
);

const getColorMapValue = (colorMap, category) => {
  if (!colorMap || !category) return null;
  if (colorMap[category]) return colorMap[category];

  const matchingKey = Object.keys(colorMap).find(
    (key) => normalizeDepartmentCategory(key) === category,
  );
  return matchingKey ? colorMap[matchingKey] : null;
};

const getStablePaletteColor = (category) => {
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = ((hash * 31) + category.charCodeAt(i)) % FALLBACK_PALETTE.length;
  }
  return FALLBACK_PALETTE[hash];
};

export const getDowntimeCategoryColor = (category, config = {}) => {
  const normalizedCategory = getCanonicalDepartmentCategory(category);
  return getColorMapValue(config && config.departmentColors, normalizedCategory)
    || getColorMapValue(DEFAULT_DEPARTMENT_COLORS, normalizedCategory)
    || getStablePaletteColor(normalizedCategory);
};

export const buildDowntimeDepartmentList = ({
  categoryMap = {},
  downtimeReasons = [],
} = {}) => {
  const departments = {};

  const addDepartment = (category) => {
    const normalizedCategory = getCanonicalDepartmentCategory(category);
    if (!normalizedCategory || normalizedCategory === '-') return;

    if (!departments[normalizedCategory]) {
      departments[normalizedCategory] = formatDepartmentCategory(normalizedCategory);
    }
  };

  const safeReasons = Array.isArray(downtimeReasons) ? downtimeReasons : [];
  safeReasons.forEach((reason) => {
    if (reason.category && reason.category !== '-') addDepartment(reason.category);
    else if (reason.department && reason.department !== '-') addDepartment(reason.department);
  });

  Object.keys(categoryMap || {}).forEach((category) => {
    if (category !== '-') addDepartment(category);
  });

  addDepartment('No Reason');

  return Object.values(departments);
};

const mergeDepartmentValue = (total, value) => {
  if (typeof value === 'number') return (Number(total) || 0) + value;
  if (!value || typeof value !== 'object') return total;

  const mergedValue = total && typeof total === 'object' ? { ...total } : {};
  Object.keys(value).forEach((nestedKey) => {
    mergedValue[nestedKey] = (Number(mergedValue[nestedKey])
     || 0) + (Number(value[nestedKey]) || 0);
  });
  return mergedValue;
};

export const getDowntimeDepartmentValue = (categoryMap = {}, category) => {
  const normalizedCategory = getCanonicalDepartmentCategory(category);
  return Object.keys(categoryMap || {}).reduce((total, key) => {
    if (getCanonicalDepartmentCategory(key) !== normalizedCategory) return total;
    return mergeDepartmentValue(total, categoryMap[key]);
  }, 0);
};

export const getDowntimeRowValue = (row = {}) => {
  if (!row || typeof row !== 'object') return 0;
  if ('totaldowntimeinmins' in row) return Number(row.totaldowntimeinmins) || 0;
  if ('downtime' in row) return Number(row.downtime) || 0;
  return 0;
};

export const getDowntimeCategoryFromRow = (row = {}, downtimeReasons = [], fallbackCategory = 'Other') => {
  const rowReasonText = (getFirstValue(row, REASON_TEXT_FIELDS) || '').toLowerCase().trim();
  const rowCategory = (getFirstValue(row, CATEGORY_FIELDS) || '').toString().toLowerCase().trim();
  const rowDepartment = (getFirstValue(row, DEPARTMENT_FIELDS) || '').toString().toLowerCase().trim();

  // FIX: Catch empty/default backend states immediately so they don't become "Other"
  if (rowReasonText === 'no reason' || rowReasonText === 'none') return 'No Reason';

  const safeReasons = Array.isArray(downtimeReasons) ? downtimeReasons : [];

  const officialReason = safeReasons.find((reason) => {
    if (!reason) return false;
    if (reason.code && row.code && reason.code.toString() === row.code.toString() && row.code !== '-') {
      return true;
    }

    const masterText = (reason.name || reason.reason || reason.downtimereason || '').toLowerCase().trim();
    const masterCategoryText = (reason.category || '').toString().toLowerCase().trim();
    const masterDepartmentText = (reason.department || '').toString().toLowerCase().trim();

    if (rowReasonText && masterText === rowReasonText) return true;
    if (rowCategory && masterCategoryText && rowCategory === masterCategoryText) return true;
    if (rowDepartment && masterDepartmentText
       && rowDepartment === masterDepartmentText) return true;

    return false;
  });

  if (officialReason) {
    const masterDepartment = getFirstValue(officialReason, DEPARTMENT_FIELDS);
    if (masterDepartment && masterDepartment !== '-') return formatDepartmentCategory(masterDepartment);

    const masterCategory = getFirstValue(officialReason, CATEGORY_FIELDS);
    if (masterCategory && masterCategory !== '-') return formatDepartmentCategory(masterCategory);
  }

  if (rowDepartment && rowDepartment !== '-') return formatDepartmentCategory(rowDepartment);
  if (rowCategory && rowCategory !== '-') return formatDepartmentCategory(rowCategory);

  return formatDepartmentCategory(fallbackCategory);
};

export const summarizeDowntimeByCategory = (rows = [], downtimeReasons = []) => {
  const safeReasons = Array.isArray(downtimeReasons) ? downtimeReasons : [];
  return rows.reduce((acc, row) => {
    const value = getDowntimeRowValue(row);
    // Uses 'Other' only if all logic fails, but 'no reason' will now be caught safely!
    const category = getDowntimeCategoryFromRow(row, safeReasons, 'Other');
    acc[category] = (Number(acc[category]) || 0) + value;
    return acc;
  }, {});
};

export const summarizeDowntimeByMachineCategory = (rows = [], downtimeReasons = []) => {
  const safeReasons = Array.isArray(downtimeReasons) ? downtimeReasons : [];
  const machineSet = new Set();
  const deptMap = {};

  rows.forEach((row) => {
    const mName = row.machinename || row.machine || row.assetname || 'Unknown';
    const value = getDowntimeRowValue(row);
    const category = getDowntimeCategoryFromRow(row, safeReasons, 'Other');

    machineSet.add(mName);
    if (!deptMap[category]) deptMap[category] = {};
    deptMap[category][mName] = (Number(deptMap[category][mName]) || 0) + value;
  });

  return {
    categories: Array.from(machineSet).sort(),
    deptMap,
  };
};
