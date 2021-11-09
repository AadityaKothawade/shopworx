import { set, toggle } from '@shopworx/services/util/store.helper';
/* eslint-disable */
export default {
  namespaced: true,
  state: {
    lines: [],
    sublines: [],
    stations: [],
    subStations: [],
    processes: [],
    addSublineDialog: false,
    addStationDialog: false,
    addSubstationDialog: false,
    addProcessDialog: false,
    updateSublineDialog: false,
    updateSubstationDialog: false,
    updateStationDialog: false,
    updateProcessDialog: false,
    allSublines: [],
    allStations: [],
    stationsbylines: [],
    substationsbylines: [],
    selectedLine: {},
    subStationName: {},
    runningOrderList: [],
    roadMapDetailsRecord: [],
    parametersList: [],
    subStationsForIP: [],
    assets: {},
    filter: false,
    sublineByline: [],
    stationBySubline: [],
    subStationByStation: [],
    processBySubStation: [],
  },
  mutations: {
    setSelectedLine: set('selectedLine'),
    setLines: set('lines'),
    setSublines: set('sublines'),
    setStations: set('stations'),
    setSubStations: set('subStations'),
    setProcesses: set('processes'),
    setAddSublineDialog: set('addSublineDialog'),
    // setAddStationDialog: set('addStationDialog'),
    setAddSubstationDialog: set('addSubstationDialog'),
    setAddProcessDialog: set('addProcessDialog'),
    setUpdateSublineDialog: set('updateSublineDialog'),
    setUpdateStationDialog: set('updateStationDialog'),
    setUpdateSubstationDialog: set('updateSubstationDialog'),
    setUpdateProcessDialog: set('updateProcessDialog'),
    setAllSublines: set('allSublines'),
    setAllStations: set('allStations'),
    setSublinesbyline: set('sublineByline'),
    setStationbySubLines: set('stationBySubline'),
    setSubStationbyStation: set('subStationByStation'),
    setProcessbySubStation: set('processBySubStation'),
    setStationsbyline: set('stationsbylines'),
    setSubStationsbyline: set('substationsbylines'),
    setSubStationName: set('subStationName'),
    setrunningOrderList: set('runningOrderList'),
    setRoadMapDetailsRecord: set('roadMapDetailsRecord'),
    setParametersList: set('parametersList'),
    setAssets: set('assets'),
    toggleFilter: toggle('filter'),
    setFilter: set('filter'),
  },
  actions: {
    createElementsandTags: async ({ dispatch }, elementsAndTags) => {
      const createElements = elementsAndTags.map(async (m) => {
        const { element, tags } = m;
        const e = await dispatch('element/getElement', element.elementName, { root: true });
        if (!e) {
          const payload = {
            element,
            tags,
          };
          await dispatch('element/createElementAndTags', payload, { root: true });
          // TODO - Enable Kafka binding after platform fix (Restriction - origin user)
          // if (element.elementName.includes('process_')) {
          //   await dispatch('createKafkaBinding', element.elementName);
          // }
        }
      });
      await Promise.all(createElements);
    },
    createKafkaBinding: async ({ dispatch }, elementName) =>{
      const payload = {
        masterElementName: elementName,
        operationType: 'WRITE',
        topics: 'process-operations',
        enable: true,
      }
      let bindingResponse = await dispatch('user/createkafkaBinding', payload, { root: true });
      payload.operationType = 'UPDATE';
      bindingResponse = await dispatch('user/createkafkaBinding', payload, { root: true });
      if (bindingResponse) {
        return true;
      }
      return false;
    },
    getAssets: async ({ commit, dispatch }) => {
      const assets = await dispatch('industry/getAssets', null, { root: true });
      if (assets && assets.length) {
        commit('setAssets', assets);
        return true;
      }
      return false;
    },
    getSubStationIdElement: async ({ dispatch }, object) => {
      const elementsArray = await dispatch('element/getElementsBySite', object.siteId, {
        root: true,
      });
      const elementsToDelete = [];
      for (const elementObject of elementsArray) {
        if (elementObject.element.elementName.includes(object.substationid)) {
          elementsToDelete.push(elementObject);
        }
      }
      if (elementsToDelete) {
        return elementsToDelete;
      }
      return false;
    },
    inactiveElement: async ({ dispatch }, object) => {
      const results = await dispatch(
        'element/changeElementStatusById',
        {
          payload: object,
          elementId: object.elementId,
        },
        { root: true },
      );
      if (results) {
        return results;
      }
      return false;
    },
    getParameterList: async ({ dispatch, commit }) => {
      const parameterRecords = await dispatch(
        'element/getRecords',
        {
          elementName: 'parameters',
        },
        { root: true },
      );
      commit('setParametersList', parameterRecords);
    },
    downloadToPLC: async ({ dispatch }, payload) => {
      const substations = await dispatch(
        'element/postSocket',
        {
          functionName: 'parameterupload',
          payload,
        },
        { root: true },
      );
      return substations;
    },
    getRunningOrder: async ({ dispatch, commit }, query) => {
      query = '?query=orderstatus=="Running"';
      const runningOrderList = await dispatch(
        'element/getRecords',
        {
          elementName: 'order',
          query,
        },
        { root: true },
      );
      commit('setrunningOrderList', runningOrderList);
      return true;
    },
    getRoadMapDetailsRecord: async ({ dispatch, commit }) => {
      const roadMapDetailsRecord = await dispatch(
        'element/getRecords',
        {
          elementName: 'roadmapdetails',
        },
        { root: true },
      );
      commit('setRoadMapDetailsRecord', roadMapDetailsRecord);
    },
    getLines: async ({ dispatch, commit }, query) => {
      const lineList = await dispatch(
        'element/getRecords',
        {
          elementName: 'line',
          query,
        },
        { root: true },
      );
      commit('setLines', lineList);
      return true;
    },
    getSublines: async ({ dispatch, commit }, query) => {
      const sublines = await dispatch(
        'element/getRecords',
        {
          elementName: 'subline',
          query,
        },
        { root: true },
      );
      commit('setSublines', sublines);
    },
    getStations: async ({ dispatch, commit }, query) => {
      const stations = await dispatch(
        'element/getRecords',
        {
          elementName: 'station',
          query,
        },
        { root: true },
      );
      commit('setStations', stations);
      return true;
    },
    getfilteredSubline: async ({ dispatch, commit }, query) => {
      const sublinebyLines = await dispatch(
        'element/getRecords',
        {
          elementName: 'subline',
          query,
        },
        { root: true },
      );
      commit('setSublinesbyline', sublinebyLines);
      return true;
    },
    getfilteredStation: async ({ dispatch, commit }, query) => {
      const stationbySubLines = await dispatch(
        'element/getRecords',
        {
          elementName: 'station',
          query,
        },
        { root: true },
      );
      commit('setStationbySubLines', stationbySubLines);
      return true;
    },
    getfilteredSubStation: async ({ dispatch, commit }, query) => {
      const subStationbyStation = await dispatch(
        'element/getRecords',
        {
          elementName: 'substation',
          query,
        },
        { root: true },
      );
      commit('setSubStationbyStation', subStationbyStation);
      return true;
    },
    getfilteredProcess: async ({ dispatch, commit }, query) => {
      const processbySubStation = await dispatch(
        'element/getRecords',
        {
          elementName: 'process',
          query,
        },
        { root: true },
      );
      commit('setProcessbySubStation', processbySubStation);
      return true;
    },
    getStationbyline: async ({ dispatch, commit }, query) => {
      const stationsbylines = await dispatch(
        'element/getRecords',
        {
          elementName: 'station',
          query,
        },
        { root: true },
      );
      commit('setStationsbyline', stationsbylines);
      return true;
    },
    getSubStationbyline: async ({ dispatch, commit }, query) => {
      // const query = `?query=lineid==${this.selectedLine.id}`;
      const substationsbylines = await dispatch(
        'element/getRecords',
        {
          elementName: 'substation',
          query,
        },
        { root: true },
      );
      commit('setSubStationsbyline', substationsbylines);
      return true;
    },
    getAllSublines: async ({ dispatch, commit }, query) => {
      const allSublines = await dispatch(
        'element/getRecords',
        {
          elementName: 'subline',
          query,
        },
        { root: true },
      );
      commit('setAllSublines', allSublines);
      return true;
    },
    getAllStations: async ({ dispatch, commit }, query) => {
      const allStations = await dispatch(
        'element/getRecords',
        {
          elementName: 'station',
          query,
        },
        { root: true },
      );
      commit('setAllStations', allStations);
      return true;
    },
    getSubStations: async ({ dispatch, commit }, query) => {
      const list = await dispatch(
        'element/getRecords',
        {
          elementName: 'substation',
          query,
        },
        { root: true },
      );
      let subStations = [];
      if (list && list.length) {
        subStations = list.map((l) => ({
          ...l,
          stationcolor: 0,
          // numberIndex: index + 1,
        }));
        commit('setSubStations', subStations);
        return true;
      } else {
        return false;
      }
    },
    getSubStationName: async ({ dispatch, commit }, query) => {
      const subStations = await dispatch(
        'element/getRecords',
        {
          elementName: 'substation',
          query,
        },
        { root: true },
      );
      if (subStations && subStations.length) {
        commit('setSubStationName', subStations);
        return true;
      } else {
        return false;
      }
    },
    getProcesses: async ({ dispatch, commit }, query) => {
      const processes = await dispatch(
        'element/getRecords',
        {
          elementName: 'process',
          query,
        },
        { root: true },
      );
      if (processes && processes.length) {
        commit('setProcesses', processes);
        return true;
      } else {
        return false;
      }
    },
    createSubline: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'subline',
          payload,
        },
        { root: true },
      );
      if (created) {
        const query = `?query=lineid==${payload.lineid}`;
        await dispatch('getSublines', query);
      }
      return created;
    },
    createStation: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'station',
          payload,
        },
        { root: true },
      );
      if (created) {
        await dispatch('getStations');
      }
      return created;
    },
    createSubstation: async ({ dispatch }, payload) => {
      let list = [];
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'substation',
          payload,
        },
        { root: true },
      );
      if (created) {
        await dispatch('getSubStations');
      }
      return created;
    },
    createProcess: async ({ dispatch, commit }, payload) => {
      let list = [];
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'process',
          payload,
        },
        { root: true },
      );
      if (created) {
        dispatch('getProcesses');
      }
      return created;
    },
    createLine: async ({ dispatch, commit }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'line',
          payload,
        },
        { root: true },
      );
      if (created) {
        await dispatch('getLines');
      }
      return created;
    },
    updateLine: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'line',
          queryParam: payload.query,
          payload: payload.payload,
        },
        { root: true },
      );
      return created;
    },
    updateSubline: async ({ dispatch, commit }, payload) => {
      const created = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'subline',
          queryParam: payload.query,
          payload: payload.payload,
        },
        { root: true },
      );
      if (created) {
        const query = `?query=lineid==${payload.lineid}`;
        dispatch('getSublines', query);
      }
      return created;
    },
    updateMainLineFlagToSubStations: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'substation',
          queryParam: payload.query,
          payload: payload.payload,
        },
        { root: true },
      );
      return created;
    },
    updateProcess: async ({ dispatch, commit }, payload) => {
      const created = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'process',
          queryParam: payload.query,
          payload: payload.payload,
        },
        { root: true },
      );
      if (created) {
        dispatch('getProcesses');
      }
      return created;
    },
    updateSubstation: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'substation',
          queryParam: payload.query,
          payload: payload.payload,
        },
        { root: true },
      );
      if (created) {
        await dispatch('getSubStations');
      }
      return created;
    },
    updateStation: async ({ dispatch, commit }, payload) => {
      const created = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'station',
          queryParam: payload.query,
          payload: payload.payload,
        },
        { root: true },
      );
      if (created) {
        dispatch('getStations');
      }
      return created;
    },
    updateIpAddressForParameters: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'parameters',
          queryParam: payload.query,
          payload: payload.payload,
        },
        { root: true },
      );
      return created;
    },
    deleteProcess: async ({ dispatch, commit }, id) => {
      const deleted = await dispatch(
        'element/deleteRecordByQuery',
        {
          elementName: 'process',
          queryParam: `?query=id=="${id}"`,
        },
        { root: true },
      );
      if (deleted) {
        dispatch('getProcesses');
      }
      return deleted;
    },
    deleteSubline: async ({ dispatch, commit }, object) => {
      const deleted = await dispatch(
        'element/deleteRecordByQuery',
        {
          elementName: 'subline',
          queryParam: `?query=id=="${object.id}"`,
        },
        { root: true },
      );
      if (deleted) {
        // TODO - call delete station
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'station',
            queryParam: `?query=sublineid=="${object.id}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        // TODO - call delete substation
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'substation',
            queryParam: `?query=sublineid=="${object.id}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        // TODO - call delete process
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'process',
            queryParam: `?query=sublineid=="${object.id}"`,
          },
          { root: true },
        );
      }
      if (deleted && object.roadmapid) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'roadmaplist',
            queryParam: `?query=id=="${object.roadmapid}"`,
          },
          { root: true },
        );
      }
      if (deleted && object.roadmapid) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'roadmapdetails',
            queryParam: `?query=roadmapid=="${object.roadmapid}"`,
          },
          { root: true },
        );
      }
      if (deleted && object.roadmapid) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'order',
            queryParam: `?query=roadmapid=="${object.roadmapid}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        const query = `?query=lineid==${object.lineid}`;
        dispatch('getSublines', query);
      }
      return deleted;
    },
    deleteStation: async ({ dispatch, commit }, object) => {
      const deleted = await dispatch(
        'element/deleteRecordByQuery',
        {
          elementName: 'station',
          queryParam: `?query=id=="${object.id}"`,
        },
        { root: true },
      );
      if (deleted) {
        // TODO - call delete substation
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'substation',
            queryParam: `?query=stationid=="${object.id}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        // TODO - call delete process
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'process',
            queryParam: `?query=substationid=="${object.id}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'roadmaplist',
            queryParam: `?query=id=="${object.roadmapid}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'roadmapdetails',
            queryParam: `?query=roadmapid=="${object.roadmapid}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'order',
            queryParam: `?query=roadmapid=="${object.roadmapid}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        dispatch('getStations');
      }
      return deleted;
    },
    deleteSubstation: async ({ dispatch }, object) => {
      const deleted = await dispatch(
        'element/deleteRecordByQuery',
        {
          elementName: 'substation',
          queryParam: `?query=id=="${object.id}"`,
        },
        { root: true },
      );
      if (deleted) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'process',
            queryParam: `?query=substationid=="${object.id}"`,
          },
          { root: true },
        );
      }
      if (deleted && object.elements) {
        for (const element of object.elements) {
          element.element.status = object.status;
          await dispatch(
            'element/changeElementStatusById',
            {
              payload: element.element,
              elementId: element.element.id,
            },
            { root: true },
          );
          const payloadData = [];
          element.tags.forEach((tag) => {
            payloadData.push({ tagId: tag.id, elementId: tag.elementId, status: object.status });
          });
          await dispatch(
            'element/updateTagById',
            {
              payload: payloadData,
            },
            { root: true },
          );
        }
      }
      if (deleted) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'parameters',
            queryParam: `?query=substationid=="${object.id}"`,
          },
          { root: true },
        );
      }
      if (deleted) {
        dispatch('getSubStations');
      }
      return deleted;
    },
    inactiveRealElement: async ({ dispatch }, payload) => {
      const updated = await dispatch(
        'element/updateElementStatusById',
        {
          id: payload.elementId,
          payload: { status: payload.status },
        },
        { root: true },
      );
      return updated;
    },
    inactiveProcessElement: async ({ dispatch }, payload) => {
      const updated = await dispatch(
        'element/updateElementStatusById',
        {
          id: payload.elementId,
          payload: { status: payload.status },
        },
        { root: true },
      );
      return updated;
    },
  },
};
