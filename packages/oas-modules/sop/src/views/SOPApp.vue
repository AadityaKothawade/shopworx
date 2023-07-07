<template>
  <div style="height:100%">
    <portal to="app-header">
      <span>{{ $t('sopView.title') }}</span>
      <v-btn icon small class="ml-4 mb-1">
        <v-icon>$info</v-icon>
      </v-btn>
    </portal>
    <Loading v-if="loading" />
    <template v-else>
      <SOPToolbar />
      <SOPDrawer />
      <FilePreview />
    </template>
  </div>
</template>

<script>
import { mapMutations, mapActions, mapState } from 'vuex';
import Loading from './Loading.vue';
import SOPToolbar from '../components/SOPToolbar.vue';
import SOPDrawer from '../components/SOPDrawer.vue';
import FilePreview from '../components/FilePreview.vue';

export default {
  name: 'SOPApp',
  components: {
    Loading,
    SOPToolbar,
    SOPDrawer,
    FilePreview,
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
    const config = localStorage.getItem(this.storageLocation.sop);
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
    ...mapActions('helper', ['getSchemaAndLabel']),
  },
  watch: {
    config: {
      deep: true,
      handler(val) {
        localStorage.setItem(this.storageLocation.sop, JSON.stringify(val));
      },
    },
  },
};
</script>
