export const REPORTS = Object.freeze({
  hour: 'hourlyenergydashboard',
  shift: 'shiftenergydashboard',
});

export function getActiveSite(state, rootState) {
  let activeSite = state.siteId;

  if (!activeSite && rootState.user) {
    activeSite = rootState.user.activeSite || rootState.user.activeSiteId;
  }

  if (!activeSite) {
    try {
      const lUser = JSON.parse(localStorage.getItem('user') || '{}');
      activeSite = lUser.activeSite || lUser.activeSiteId;
    } catch (e) {
      activeSite = null;
    }
  }

  if (!activeSite) activeSite = localStorage.getItem('activeSiteId');

  return activeSite || null;
}

export function normalizeBusinessDate(dateValue, fallbackTs) {
  if (!dateValue) {
    return new Date(fallbackTs).setHours(0, 0, 0, 0);
  }

  const dateStr = String(dateValue);

  if (dateStr.length === 8 && /^\d{8}$/.test(dateStr)) {
    const year = parseInt(dateStr.substring(0, 4), 10);
    const month = parseInt(dateStr.substring(4, 6), 10) - 1;
    const day = parseInt(dateStr.substring(6, 8), 10);
    return new Date(year, month, day).getTime();
  }

  const numericDate = Number(dateValue);
  if (!Number.isNaN(numericDate) && numericDate > 1577836800000) {
    return numericDate;
  }

  return new Date(fallbackTs).setHours(0, 0, 0, 0);
}

export function formatDateValue(timestamp) {
  const dateObj = new Date(timestamp);
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return Number(`${year}${month}${day}`);
}

export function parseReportData(data) {
  let parsedData = data;

  if (typeof parsedData === 'string') parsedData = JSON.parse(parsedData);
  if (parsedData && parsedData.reportData) {
    const inner = parsedData.reportData;
    parsedData = typeof inner === 'string' ? JSON.parse(inner) : inner;
  }

  return parsedData || {};
}
