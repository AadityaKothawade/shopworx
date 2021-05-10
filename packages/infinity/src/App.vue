<template>
  <v-app>
    <infinity-snackbar />
    <infinity-invalidate-session />
    <confirm-dialog ref="confirm" />
    <infinity-loading v-if="infinityLoading" />
    <router-view v-else />
  </v-app>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import ApiService from '@shopworx/services/api/api.service';
import InfinitySnackbar from '@/components/core/InfinitySnackbar.vue';
import InfinityInvalidateSession from '@/components/core/InfinityInvalidateSession.vue';
import ConfirmDialog from '@shopworx/ui-components/widgets/other/ConfirmDialog.vue';
import InfinityLoading from '@/components/core/InfinityLoading.vue';

export default {
  components: {
    InfinitySnackbar,
    InfinityInvalidateSession,
    InfinityLoading,
    ConfirmDialog,
  },
  computed: {
    ...mapState('helper', ['isDark', 'infinityLoading']),
    ...mapState('auth', ['sessionId']),
  },
  async created() {
    const dark = localStorage.getItem('dark');
    this.setIsDark(dark ? JSON.parse(dark) : false);
    if (!this.sessionId) {
      this.initAuth();
    }
  },
  mounted() {
    this.$root.$confirm = this.$refs.confirm;
    const instance = ApiService.getAxiosInstance();
    instance.interceptors.response.use((res) => {
      if (res.status === 202 && res.data.errors.errorCode === 'INVALID_SESSION') {
        this.setIsSessionValid(false);
      }
      return res;
    }, (error) => {
      this.$router.push({ name: '500' });
      return Promise.reject(error);
    });
  },
  watch: {
    isDark() {
      this.$vuetify.theme.dark = this.isDark;
      localStorage.setItem('dark', this.isDark);
    },
  },
  methods: {
    ...mapActions('auth', ['initAuth']),
    ...mapMutations('helper', [
      'setIsDark',
      'setIsSessionValid',
    ]),
  },
};
</script>
