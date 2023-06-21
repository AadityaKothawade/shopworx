import { set, toggle } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
// eslint-disable-next-line
const groupByKey = (list, key) => list.reduce((hash, obj) => ({...hash, [obj[key]]:( hash[obj[key]] || [] ).concat(obj)}), {})

export default ({
  namespaced: true,
  state: {
    modules: [],
    types: [{
      name: 'Machine-wise Parts',
      value: 'machine-wise-parts',
    }, {
      name: 'Machines',
      value: 'machines',
    }, {
      name: 'Parts',
      value: 'parts',
    }, {
      name: 'General',
      value: 'general',
    }],
    type: null,
    machines: [],
    parts: [],
    partmatrix: [],
    filetypes: ['png', 'pdf', 'mp4'],
    sop: null,
    machine: null,
    part: null,
    filetype: null,
    drawer: true,
    shifts: [],
    loading: false,
    module: null,
    error: false,
    lastRefreshedAt: null,
  },
  mutations: {
    setModule: set('module'),
    setModules: set('modules'),
    setType: set('type'),
    setMachines: set('machines'),
    setMachine: set('machine'),
    setParts: set('parts'),
    setPart: set('part'),
    setPartMatrix: set('partmatrix'),
    setFileType: set('filetype'),
    setSOP: set('sop'),
    setDrawer: set('drawer'),
    toggleDrawer: toggle('drawer'),
    setLoading: set('loading'),
    setError: set('error'),
  },
  actions: {
    fetchModules: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'sopcategories',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setModules', records);
        return true;
      }
      return false;
    },
    fetchMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachines', records);
        return true;
      }
      return false;
    },
    fetchParts: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'part',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setParts', records);
        return true;
      }
      return false;
    },
    fetchPartMatrix: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'partmatrix',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPartMatrix', records);
        return true;
      }
      return false;
    },
    fetchSOPs: async ({ dispatch }, query) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'filemaster', query },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getFile: async ({ dispatch }, downloadLink) => {
      const records = await dispatch(
        'file/downloadMedia',
        downloadLink,
        { root: true },
      );
      if (records) {
        return window.URL.createObjectURL(records);
      }
      return false;
    },
  },
  getters: {
    machineList: ({ machines, type, partmatrix }) => {
      let machineList = [];
      if (type === 'machine-wise-parts') {
        if (partmatrix && partmatrix.length) {
          const machinenames = partmatrix.map((p) => p.machinename);
          // machineList = machinenames;
          machineList = [...new Set(machinenames)].map((machinename) => ({
            text: machinename,
            value: machinename,
          }));
        }
      }
      if (type === 'machines') {
        if (machines && machines.length) {
          machineList = sortArray(machines, 'machinename').map(({ machinename }) => ({
            text: machinename,
            value: machinename,
          }));
        }
      }
      return machineList;
    },
    partList: ({
      type,
      parts,
      partmatrix,
      machine,
    }) => {
      let partList = [];
      if (type === 'machine-wise-parts') {
        if (partmatrix && partmatrix.length) {
          const machinewiseparts = groupByKey(partmatrix, 'machinename');
          partList = machinewiseparts[machine];
        }
      } else {
        partList = parts;
      }
      return partList;
    },
  },
});
