import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    stations: [],
    toolstatus: [],
    toolChangeRequest: [],
    toolChangePrepared: [],
    assetId: 0,
    selectedStation: null,
  },
  mutations: {
    setStations: set('stations'),
    setToolStatus: set('toolstatus'),
    setAssetId: set('assetid'),
    setToolChangeRequest: set('toolChangeRequest'),
    setToolChangePrepared: set('toolChangePrepared'),
    setSelectedStation: set('selectedStation'),
  },
  getters: {
    mappedTools({ toolChangePrepared, toolChangeRequest }) {
      const preparedMap = toolChangePrepared.reduce((r, a) => {
        r[a.substationid] = r[a.substationid] || [];
        r[a.substationid].push(a);
        return r;
      }, Object.create(null));
      toolChangeRequest.forEach((element) => {
        const arr = [];
        Object.keys(element).forEach((key) => {
          const id = key.split('t')[1];
          if (key[0] === 't' && !Number.isNaN(Number(id))) {
            const obj = { title: `T${id}`, requested: element[key], prepared: 0 };
            if (preparedMap[element.substationid] && preparedMap[element.substationid].length) {
              obj.prepared = preparedMap[element.substationid][0][key];
            }
            arr.push(obj);
          }
        });
        element.data = arr;
        return element;
      });
      return toolChangeRequest;
    },
  },
  actions: {
    getStations: async ({ dispatch, commit, state }, query) => {
      const { stations } = state;
      const localStations = await dispatch(
        'element/getRecords',
        {
          elementName: 'station',
          query,
        },
        { root: true },
      );
      if (stations.length) {
        commit('setAssetId', stations[0].assetid);
      }
      stations.push(...localStations);
      commit('setStations', stations);
      return true;
    },
    getToolChangePrepared: async ({ dispatch, commit, state }, query) => {
      const { toolChangePrepared } = state;
      let localToolStatus = await dispatch(
        'element/getRecords',
        {
          elementName: 'toolchangeprepared',
          query,
        },
        { root: true },
      );
      localToolStatus = await dispatch('removeRawFields', localToolStatus);
      toolChangePrepared.push(...localToolStatus);
      commit('setToolChangePrepared', localToolStatus);
      return true;
    },
    getToolChangeRequested: async ({ dispatch, commit, state }, query) => {
      const { toolChangeRequest } = state;
      let localToolStatus = await dispatch(
        'element/getRecords',
        {
          elementName: 'toolchangerequest',
          query,
        },
        { root: true },
      );
      localToolStatus = await dispatch('removeRawFields', localToolStatus);
      toolChangeRequest.push(...localToolStatus);
      commit('setToolChangeRequest', localToolStatus);
      return true;
    },
    removeRawFields({ state }, data) {
      console.log(state);
      for (let i = 0; i < data.length; i += 1) {
        delete data[i].assetid;
        delete data[i].elementName;
        delete data[i].siteId;
        delete data[i].year;
        delete data[i].month;
        delete data[i].week;
        delete data[i].day;
        delete data[i].hour;
        delete data[i].shiftName;
        delete data[i].isBreak;
        delete data[i].breakName;
        delete data[i].isHoliday;
        delete data[i].holidayName;
        delete data[i].shiftHour;
        delete data[i].date;
        delete data[i].displayHour;
        delete data[i].hourlyBreakTime;
        delete data[i].hourlyAvailableTime;
        delete data[i].shiftBreakTime;
        delete data[i].shiftAvailableTime;
        delete data[i].elementId;
        delete data[i].customerId;
        delete data[i].userId;
        delete data[i].createdTimestamp;
        delete data[i].modifiedtimestamp;
        delete data[i].questions;
      }
      return data;
    },
  },
});
