import { set, toggle } from '@shopworx/services/util/store.helper';
// eslint-disable-next-line
const groupByKey = (list, key) => list.reduce((hash, obj) => ({...hash, [obj[key]]:( hash[obj[key]] || [] ).concat(obj)}), {})

export default ({
  namespaced: true,
  state: {
    modules: [],
    type: null,
    machines: [],
    parts: [],
    partmatrix: [],
    filetypes: ['png', 'pdf', 'mp4'],
    sop: null,
    machine: null,
    submachines: null,
    submachine: null,
    part: null,
    filetype: null,
    drawer: true,
    shifts: [],
    loading: false,
    module: null,
    error: false,
    lastRefreshedAt: null,
    pdfPages: 1,
  },
  mutations: {
    setModule: set('module'),
    setModules: set('modules'),
    setType: set('type'),
    setMachines: set('machines'),
    setMachine: set('machine'),
    setSubMachines: set('submachines'),
    setParts: set('parts'),
    setPart: set('part'),
    setPartMatrix: set('partmatrix'),
    setFileType: set('filetype'),
    setSOP: set('sop'),
    setDrawer: set('drawer'),
    toggleDrawer: toggle('drawer'),
    setLoading: set('loading'),
    setError: set('error'),
    setPDFPages: set('pdfPages'),
    setSubMachine: set('submachine'),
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
          query: '?sortquery=sequence==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachines', records);
        return true;
      }
      return false;
    },
    fetchSubMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'submachine',
          query: '?sortquery=sequence==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSubMachines', records);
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
    getFile: async ({ state, dispatch, commit }, downloadLink) => {
      const { filetype } = state;
      const records = await dispatch(
        'file/downloadMedia',
        downloadLink,
        { root: true },
      );
      if (records) {
        if (filetype === 'pdf') {
          const reader = new FileReader();
          reader.readAsBinaryString(records);
          reader.onloadend = () => {
            const count = reader.result.match(/\/Type[\s]*\/Page[^s]/g).length;
            commit('setPDFPages', count);
          };
        }
        return window.URL.createObjectURL(records);
      }
      return false;
    },
  },
  getters: {
    machineList: ({
      machines, submachines,
      type, partmatrix,
    }) => {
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
      if (type === 'machines-sub-machines') {
        if (submachines && submachines.length) {
          const machinenames = submachines.map((s) => s.machinename);
          // machineList = machinenames;
          machineList = [...new Set(machinenames)].map((machinename) => ({
            text: machinename,
            value: machinename,
          }));
        }
      }
      if (type === 'machines') {
        if (machines && machines.length) {
          machineList = machines.map(({ machinename }) => ({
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
    submachineList: ({
      type,
      submachines,
      machine,
    }) => {
      let partList = [];
      if (type === 'machines-sub-machines') {
        if (submachines && submachines.length) {
          const machinewiseparts = groupByKey(submachines, 'machinename');
          partList = machinewiseparts[machine];
        }
      } else {
        partList = submachines;
      }
      return partList;
    },
  },
});
