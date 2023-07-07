<template>
  <v-select
    dense
    outlined
    :label="$t('sopView.module')"
    v-model="selectedModule"
    :items="modules"
    item-text="module"
    item-value="module"
    prepend-inner-icon="mdi-crosshairs"
    :loading="loading"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapMutations,
  mapActions,
} from 'vuex';

export default {
  name: 'ModuleSelection',
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('sop', ['modules', 'module']),
    selectedModule: {
      get() {
        return this.module;
      },
      set(val) {
        this.setModule(val);
      },
    },
  },
  async created() {
    this.loading = true;
    await this.fetchModules();
    this.loading = false;
  },
  methods: {
    ...mapMutations('sop', ['setModule', 'setType', 'setMachine', 'setPart', 'setFileType']),
    ...mapActions('sop', ['fetchModules']),
  },
  watch: {
    selectedModule() {
      this.setType();
      this.setMachine(null);
      this.setPart(null);
      this.setFileType(null);
    },
  },
};
</script>
