<template>
  <v-select
    outline
    :items="modules"
    item-text="module"
    item-value="module"
    v-model="selectedModule"
    :label="$t('cellwiseQualityDashboard.labels.selectModule')"
  ></v-select>
</template>

<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'SelectModule',
  computed: {
    ...mapState('cellwiseQualityDashboard', ['currentModule', 'modules']),
    selectedModule: {
      get() {
        return this.currentModule;
      },
      async set(val) {
        this.setCurrentModule(val);
        this.setNoResult(null);
        this.setLoading(true);
        // this.setMaster([]);
        // await this.getMaster();
        this.setLoading(null);
      },
    },
  },
  methods: {
    ...mapMutations('cellwiseQualityDashboard', ['setCurrentModule', 'setLoading', 'setNoResult']),
  },
};
</script>
