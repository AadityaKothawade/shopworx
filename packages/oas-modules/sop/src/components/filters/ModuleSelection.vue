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
      onload: true,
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
    const module = localStorage.getItem('module');
    this.setModule(module);
    this.loading = false;
  },
  watch: {
    selectedModule(val) {
      localStorage.setItem('module', val);
      if (!this.onload) {
        this.setType();
        localStorage.setItem('type', '');
        this.setMachine(null);
        localStorage.setItem('machine', null);
        this.setPart(null);
        localStorage.setItem('part', null);
        this.setFileType(null);
        localStorage.setItem('filetype', null);
      }
      this.onload = false;
    },
  },
  methods: {
    ...mapMutations('sop', ['setModule', 'setType', 'setMachine', 'setPart', 'setFileType']),
    ...mapActions('sop', ['fetchModules']),
  },
};
</script>
