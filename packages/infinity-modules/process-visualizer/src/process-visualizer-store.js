import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
// import ElementService from '@shopworx/services/api/element.service';

// const getFormattedDate = (timestamp) => {
//   const pad = (n, s = 2) => (`${new Array(s).fill(0)}${n}`).slice(-s);
//   const d = new Date(timestamp);
//   return `${pad(d.getFullYear(), 4)}
//   -${pad(d.getMonth() + 1)}
//   -${pad(d.getDate())}
//    ${pad(d.getHours())}
//    :${pad(d.getMinutes())}
//    :${pad(d.getSeconds())}`;
// };

const EXCLUDE_TAGS = [
  'year',
  'month',
  'week',
  'day',
  'hour',
  'shiftHour',
  'isBreak',
  'breakName',
  'isHoliday',
  'holidayName',
  'shiftName',
  'date',
  'linename',
  'lineid',
  'sublineid',
  'substationid',
  'substationname',
  'stationid',
  'stationname',
];

export default ({
  namespaced: true,
  state: {
    lines: [],
    sublines: [],
    stations: [],
    substations: [],
    selectedLine: null,
    selectedSubline: null,
    selectedStation: null,
    selectedSubstation: [],
    dateFrom: null,
    dateTo: null,
    parameters: [],
  },
  mutations: {
    setLines: set('lines'),
    setSublines: set('sublines'),
    setStations: set('stations'),
    setSubstations: set('substations'),
    setSelectedLine: set('selectedLine'),
    setSelectedSubline: set('selectedSubline'),
    setSelectedStation: set('selectedStation'),
    setSelectedSubstation: set('selectedSubstation'),
    setDateFrom: set('dateFrom'),
    setDateTo: set('dateTo'),
    setParameters: set('parameters'),
  },
  actions: {
    getRecords: async ({ dispatch }, details) => {
      const { elementName, query } = details;
      const result = await dispatch(
        'element/getRecords',
        {
          elementName,
          query,
        },
        { root: true },
      );
      if (result && result.length) {
        return result;
      }
      return false;
    },
    getLines: async ({ dispatch, commit }) => {
      const details = {
        elementName: 'line',
        query: '',
      };
      const lines = await dispatch('getRecords', details);
      if (lines && lines.length) {
        commit('setLines', lines);
      } else {
        commit('setLines', []);
      }
    },
    getSublines: async ({ dispatch, commit }, details) => {
      const sublines = await dispatch('getRecords', details);
      if (sublines && sublines.length) {
        commit('setSublines', sublines);
      } else {
        commit('setSublines', []);
      }
    },
    getStations: async ({ dispatch, commit }, details) => {
      const stations = await dispatch('getRecords', details);
      if (stations && stations.length) {
        commit('setStations', stations);
      } else {
        commit('setStations', []);
      }
    },
    getSubstations: async ({ dispatch, commit }, details) => {
      const substations = await dispatch('getRecords', details);
      if (substations && substations.length) {
        commit('setSubstations', substations);
      } else {
        commit('setSubstations', []);
      }
    },
    getTags: async ({ dispatch, commit, state }) => {
      const { selectedSubstation } = state;
      // const elementDetails = [];
      let customTags = [];
      await Promise.all(selectedSubstation.map(async (ss) => {
        const result = await dispatch(
          'element/getElement',
          ss.id,
          { root: true },
        );
        if (result && result.element && result.tags && result.tags.length) {
          // elementDetails.push(result);
          const { element, tags } = result;
          tags.forEach((tag) => {
            if (!EXCLUDE_TAGS.includes(tag.tagName)) {
              if (tag.tagName === 'materialserialnumber') {
                customTags.push({
                  name: tag.tagName,
                  description: tag.tagDescription,
                });
              } else {
                customTags.push({
                  name: `${element.elementName}_${tag.tagName}`,
                  description: `${element.elementDescription}_${tag.tagDescription}`,
                });
              }
            }
          });
        }
      }));
      if (customTags.length) {
        customTags = [...new Map(customTags.map((v) => [v.name, v])).values()];
      }
      commit('setParameters', customTags);
    },
    getData: async ({ dispatch, state }) => {
      const { selectedSubstation, dateFrom, dateTo } = state;
      const finalOutput = [];
      await Promise.all(selectedSubstation.map(async (ss) => {
        const details = {
          elementName: ss.id,
          query: `?datefrom=${new Date(dateFrom).getTime()}&dateto=${new Date(dateTo).getTime()}`,
        };
        const results = await dispatch('getRecords', details);
        if (results && results.length) {
          const output = [];
          results.forEach((result) => {
            const replacedObj = {};
            Object.keys(result).forEach((key) => {
              if (key === 'materialserialnumber') {
                replacedObj[key] = result[key];
              } else {
                const newKey = `${ss.id}_${key}` || key;
                replacedObj[newKey] = result[key];
              }
            });
            output.push(replacedObj);
          });
          finalOutput.push(...output);
        }
      }));
      const result = Object.values(finalOutput.reduce((r, { materialserialnumber, ...rest }) => {
        r[materialserialnumber] = r[materialserialnumber] || { materialserialnumber };
        r[materialserialnumber] = { ...r[materialserialnumber], ...rest };
        return r;
      }, {}));
      // console.log('FINAL OUTPUT', result);
      return result || [];
    },
  },
});
