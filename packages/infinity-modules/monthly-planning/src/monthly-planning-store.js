import { set, toggle } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    drawer: false,
    monthlyPlans: [],
    parts: [],
    machines: [],
    colors: [],
    filterMachine: 'All',
    filterPart: 'All',
    filterMonth: 'All',
    filterColor: 'All',
  },
  mutations: {
    setLoading: set('loading'),
    setDrawer: set('drawer'),
    toggleDrawer: toggle('drawer'),
    setMonthlyPlans: set('monthlyPlans'),
    setParts: set('parts'),
    setMachines: set('machines'),
    setColors: set('colors'),
    setFilterMachine: set('filterMachine'),
    setFilterPart: set('filterPart'),
    setFilterMonth: set('filterMonth'),
    setFilterColor: set('filterColor'),
  },
  actions: {
    fetchParts: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'part' },
        { root: true },
      );
      if (records && records.length) {
        commit('setParts', records);
      }
    },

    fetchMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'machine' },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachines', records);
      }
    },

    createMonthlyPlanElement: async ({ dispatch }) => {
      const element = {
        collectionName: 'monthlyplan',
        elementName: 'monthlyplan',
        elementDescription: 'Monthly Production Plan',
        status: 'ACTIVE',
        industryId: 1,
        categoryType: 'ASSET',
        sequence: 1,
        elementType: 'DEFAULT',
        uniqueTag: true,
        uniqueTagName: 'planid',
        uniqueTagValue: 0,
        uniqueTagStartValue: 1,
        uniqueTagValuePrefix: '200',
        uniqueTagValueSuffix: '',
        businessTimeTagsRequired: false,
        visualizer: null,
        optional: false,
        assetBased: true,
        onboardingRequired: false,
        licenseRequired: false,
      };
      const elementId = await dispatch(
        'element/createElement',
        { element },
        { root: true },
      );
      if (elementId) {
        const tags = [
          {
            tagName: 'partname',
            tagDescription: 'Part Name',
            dataType: 'string',
            required: true,
            elementId,
          },
          {
            tagName: 'quantity',
            tagDescription: 'Planned Quantity',
            dataType: 'int',
            required: true,
            elementId,
          },
          {
            tagName: 'netweight',
            tagDescription: 'Net Weight',
            dataType: 'string',
            required: true,
            elementId,
          },
          {
            tagName: 'productionintonnage',
            tagDescription: 'Production in Tonnage',
            dataType: 'string',
            required: false,
            elementId,
          },
          {
            tagName: 'monthyear',
            tagDescription: 'Month-Year',
            dataType: 'string',
            required: true,
            elementId,
          },
          {
            tagName: 'machinename',
            tagDescription: 'Machine Name',
            dataType: 'string',
            required: false,
            elementId,
          },
          {
            tagName: 'color',
            tagDescription: 'Color',
            dataType: 'string',
            required: true,
            elementId,
          },
        ];
        const tagsCreated = await dispatch(
          'element/createElementTags',
          tags,
          { root: true },
        );
        return tagsCreated;
      }
      return false;
    },

    submitMonthlyPlan: async ({ dispatch }, records) => {
      const elementExists = await dispatch(
        'element/getElement',
        'monthlyplan',
        { root: true },
      );
      if (!elementExists) {
        await dispatch('createMonthlyPlanElement');
      }
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'monthlyplan',
          payload: records,
        },
        { root: true },
      );
      return created;
    },

    fetchMonthlyPlans: async ({ commit, dispatch }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'monthlyplan' },
        { root: true },
      );
      if (records && records.length) {
        commit('setMonthlyPlans', records);
      }
      commit('setLoading', false);
    },
  },
  getters: {
    planCount: (state) => state.monthlyPlans.length,
    filteredPlans: (state) => {
      let plans = state.monthlyPlans;
      if (state.filterMachine && state.filterMachine !== 'All') {
        plans = plans.filter((p) => p.machinename === state.filterMachine);
      }
      if (state.filterPart && state.filterPart !== 'All') {
        plans = plans.filter((p) => p.partname === state.filterPart);
      }
      if (state.filterMonth && state.filterMonth !== 'All') {
        plans = plans.filter((p) => p.monthyear === state.filterMonth);
      }
      if (state.filterColor && state.filterColor !== 'All') {
        plans = plans.filter((p) => p.color === state.filterColor);
      }
      return plans;
    },
    machineOptions: (state) => {
      const machines = state.monthlyPlans
        .map((p) => p.machinename)
        .filter((m) => m);
      return ['All', ...new Set(machines)];
    },
    partOptions: (state) => {
      const parts = state.monthlyPlans
        .map((p) => p.partname)
        .filter((p) => p);
      return ['All', ...new Set(parts)];
    },
    monthOptions: (state) => {
      const months = state.monthlyPlans
        .map((p) => p.monthyear)
        .filter((m) => m);
      return ['All', ...new Set(months)];
    },
    colorOptions: (state) => {
      const colors = state.monthlyPlans
        .map((p) => p.color)
        .filter((c) => c);
      return ['All', ...new Set(colors)];
    },
  },
});
