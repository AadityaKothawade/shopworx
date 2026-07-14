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
    selectedMonthYear: null,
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
    setSelectedMonthYear: set('selectedMonthYear'),
  },
  actions: {
    initElement: async ({ dispatch }) => {
      const elementExists = await dispatch(
        'element/getElement',
        'monthlyplan',
        { root: true },
      );
      if (!elementExists) {
        await dispatch('createMonthlyPlanElement');
      }
    },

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
            hide: false,
            assetId: 0,
            sequence: 1,
            elementId,
            tagType: 'static',
            opcTag: '',
            plantId: '',
            enabled: true,
            status: 'ACTIVE',
          },
          {
            tagName: 'quantity',
            tagDescription: 'Planned Quantity',
            dataType: 'int',
            required: true,
            hide: false,
            assetId: 0,
            sequence: 2,
            elementId,
            tagType: 'static',
            opcTag: '',
            plantId: '',
            enabled: true,
            status: 'ACTIVE',
          },
          {
            tagName: 'netweight',
            tagDescription: 'Net Weight',
            dataType: 'string',
            required: false,
            hide: false,
            assetId: 0,
            sequence: 3,
            elementId,
            tagType: 'static',
            opcTag: '',
            plantId: '',
            enabled: true,
            status: 'ACTIVE',
          },
          {
            tagName: 'productionintonnage',
            tagDescription: 'Production in Tonnage',
            dataType: 'float',
            required: false,
            hide: false,
            assetId: 0,
            sequence: 4,
            elementId,
            tagType: 'static',
            opcTag: '',
            plantId: '',
            enabled: true,
            status: 'ACTIVE',
          },
          {
            tagName: 'monthyear',
            tagDescription: 'Month-Year',
            dataType: 'int',
            required: true,
            hide: false,
            assetId: 0,
            sequence: 5,
            elementId,
            tagType: 'static',
            opcTag: '',
            plantId: '',
            enabled: true,
            status: 'ACTIVE',
          },
          {
            tagName: 'machinename',
            tagDescription: 'Machine Name',
            dataType: 'string',
            required: false,
            hide: false,
            assetId: 0,
            sequence: 6,
            elementId,
            tagType: 'static',
            opcTag: '',
            plantId: '',
            enabled: true,
            status: 'ACTIVE',
          },
          {
            tagName: 'color',
            tagDescription: 'Color',
            dataType: 'string',
            required: false,
            hide: false,
            assetId: 0,
            sequence: 7,
            elementId,
            tagType: 'static',
            opcTag: '',
            plantId: '',
            enabled: true,
            status: 'ACTIVE',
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
      try {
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
        if (!created) {
          throw new Error('Failed to create records');
        }
        return { success: true, data: created };
      } catch (e) {
        return {
          success: false,
          error: e.message || 'Failed to submit plan',
        };
      }
    },

    fetchMonthlyPlans: async ({ commit, state, dispatch }) => {
      commit('setLoading', true);
      let monthYear = state.selectedMonthYear;
      if (!monthYear) {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        monthYear = parseInt(`${y}${m}01`, 10);
        commit('setSelectedMonthYear', monthYear);
      }
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'monthlyplan',
          query: `?query=monthyear==${monthYear}`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMonthlyPlans', records);
      } else {
        commit('setMonthlyPlans', []);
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
