<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Checklist
      </template>
    </portal>
    <template>
      <checklist-toolbar />
      <checklist-drawer />
      <checklist />
    </template>
  </v-container>
</template>

<script>
import { mapMutations, mapActions, mapState } from 'vuex';
import ChecklistToolbar from '../components/ChecklistToolbar.vue';
import ChecklistDrawer from '../components/ChecklistDrawer.vue';
import Checklist from './Checklist.vue';

export default {
  name: 'Index',
  components: {
    Checklist,
    ChecklistToolbar,
    ChecklistDrawer,
  },
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('webApp', ['config', 'storageLocation']),
  },
  async created() {
    this.loading = true;
    const config = localStorage.getItem(this.storageLocation.checklist);
    if (config) {
      this.setConfig(JSON.parse(config));
    } else {
      this.resetConfig();
    }
    const appId = localStorage.getItem('appId');
    await this.getSchemaAndLabel(appId);
    this.setExtendedHeader(true);
    this.loading = false;
  },
  methods: {
    ...mapMutations('webApp', ['setConfig', 'resetConfig']),
    ...mapMutations('helper', ['setExtendedHeader']),
    ...mapActions('checklist', [
      'fetchChecklistist',
    ]),
    ...mapActions('helper', [
      'getSchemaAndLabel',
    ]),
    refreshChecklist() {
      this.fetchChecklist();
    },
  },
  watch: {
    config: {
      deep: true,
      handler(val) {
        localStorage.setItem(this.storageLocation.checklist, JSON.stringify(val));
      },
    },
  },
};
</script>
