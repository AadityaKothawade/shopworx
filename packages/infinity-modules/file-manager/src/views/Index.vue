<template>
  <div style="height:100%">
    <portal to="app-header">
      <span>{{ $t('title') }}</span>
      <v-btn icon small class="ml-4 mb-1">
        <v-icon
          v-text="'$info'"
        ></v-icon>
      </v-btn>
    </portal>
    <home />
  </div>
</template>

<script>
import { mapMutations, mapState, mapActions } from 'vuex';
import Home from './Home.vue';

export default {
  name: 'FileManagerIndex',
  components: {
    Home,
  },
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('webApp', ['config', 'storageLocation', 'appSchema']),
  },
  async created() {
    this.loading = true;
    const appId = localStorage.getItem('appId');
    await this.getAppSchema(appId);
    if (this.appSchema && this.appSchema.modules && this.appSchema.assetId) {
      this.setAssetId(this.appSchema.assetId);
      this.setModules(this.appSchema.modules);
    }
    this.loading = false;
  },
  methods: {
    ...mapMutations('webApp', ['setConfig', 'resetConfig']),
    ...mapMutations('fileManager', [
      'setModules',
      'setAssetId',
    ]),
    ...mapActions('webApp', ['getAppSchema']),
  },
};
</script>
