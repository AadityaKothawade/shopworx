const QUERY_PARAM_KEYS = ['sessionid', 'siteid'];

function extractQueryString(location = window.location) {
  const searchQuery = location.search.startsWith('?')
    ? location.search.slice(1)
    : location.search;

  if (searchQuery) {
    return searchQuery;
  }

  const hash = location.hash || '';
  const queryIndex = hash.indexOf('?');

  if (queryIndex === -1) {
    return '';
  }

  return hash.slice(queryIndex + 1);
}

export function getUrlParams(location = window.location) {
  const queryString = extractQueryString(location);
  const params = new URLSearchParams(queryString);

  return QUERY_PARAM_KEYS.reduce((result, key) => {
    const value = params.get(key);
    if (value !== null && value !== '') {
      result[key] = value;
    }
    return result;
  }, {});
}

export function getUrlParam(name, location = window.location) {
  return getUrlParams(location)[name];
}
