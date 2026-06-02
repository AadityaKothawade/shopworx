const DEFAULT_DEPARTMENT_COLORS = {
  prd: '#4CAF50',
  ppm: '#FFC107',
  qad: '#2196F3',
  tool: '#9C27B0',
  utl: '#00BCD4',
  other: '#607D8B',
  'no reason': '#F44336',
};

const DEPARTMENT_ALIASES = {
  production: 'prd',
  quality: 'qad',
  tooling: 'tool',
  utility: 'utl',
  utilities: 'utl',
};

const FALLBACK_PALETTE = [
  '#FFC107',
  '#2196F3',
  '#F44336',
  '#4CAF50',
  '#9C27B0',
  '#00BCD4',
  '#FF9800',
  '#607D8B',
  '#E91E63',
  '#3F51B5',
];

const CATEGORY_FIELDS = [
  'category',
  'categoryname',
  'categoryName',
  'category_name',
  'department',
  'departmentname',
  'departmentName',
  'department_name',
  'dept',
  'deptname',
  'deptName',
  'dept_name',
  'downtimecategory',
  'downtimeCategory',
  'downtime_category',
  'downtimecategoryname',
  'downtimeCategoryName',
  'downtime_category_name',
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
  if (value === 'no reason') return 'No Reason';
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
  config = {},
  downtimeReasons = [],
} = {}) => {
  const departments = {};

  const addDepartment = (category, preserveDisplay = false) => {
    const normalizedCategory = getCanonicalDepartmentCategory(category);
    if (!normalizedCategory || normalizedCategory === '-') return;

    if (!departments[normalizedCategory] || preserveDisplay) {
      departments[normalizedCategory] = formatDepartmentCategory(normalizedCategory);
    }
  };

  Object.keys((config && config.departmentColors) || {}).forEach((category) => {
    addDepartment(category);
  });

  Object.keys(DEFAULT_DEPARTMENT_COLORS).forEach((category) => {
    addDepartment(category);
  });

  if (Array.isArray(downtimeReasons)) {
    downtimeReasons.forEach((reason) => {
      if (reason && reason.category) addDepartment(reason.category, true);
    });
  }

  Object.keys(categoryMap || {}).forEach((category) => {
    addDepartment(category, true);
  });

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

export const getDowntimeCategoryFromRow = (row = {}, downtimeReasons = [], fallbackCategory = 'No Reason') => {
  const reportCategory = getFirstValue(row, CATEGORY_FIELDS);
  if (reportCategory) return formatDepartmentCategory(reportCategory);

  const safeReasons = Array.isArray(downtimeReasons) ? downtimeReasons : [];
  const officialReason = safeReasons.find((reason) => {
    if (reason.code && row.code && reason.code.toString() === row.code.toString() && row.code !== '-') {
      return true;
    }

    const masterText = (reason.name || reason.reason || reason.downtimereason || '')
      .toLowerCase()
      .trim();
    const reportText = (row.downtimereason || '').toLowerCase().trim();
    return masterText === reportText && reportText !== '' && reportText !== '-';
  });

  const masterCategory = officialReason && getFirstValue(officialReason, CATEGORY_FIELDS);

  return masterCategory
    ? formatDepartmentCategory(masterCategory)
    : formatDepartmentCategory(fallbackCategory);
};
