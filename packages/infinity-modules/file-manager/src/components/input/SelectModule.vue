<template>
  <v-select
    outline
    return-object
    :items="modules"
    item-text="type"
    item-value="type"
    v-model="selectedModule"
    :label="$t('labels.selectModule')"
  ></v-select>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'SelectModule',
  computed: {
    ...mapState('fileManager', ['currentModule', 'modules']),
    selectedModule: {
      get() {
        return this.currentModule;
      },
      async set(val) {
        this.setCurrentModule(val);
        this.setNoResult(null);
        this.setLoading(true);
        this.setMaster([]);
        await this.getMaster();
        this.setLoading(null);
      },
    },
  },
  methods: {
    ...mapMutations('fileManager', ['setCurrentModule', 'setMaster', 'setLoading', 'setNoResult']),
    ...mapActions('fileManager', ['getMaster']),
  },
};
</script>
