import moment from 'moment';

export const set = (property) => (state, payload) => {
  state[property] = payload;
};

export const toggle = (property) => (state) => {
  state[property] = !state[property];
};

export const formatDate = (date, locale = 'en') => {
  moment.locale(locale);
  return moment(date || new Date().getTime()).format('lll');
};
