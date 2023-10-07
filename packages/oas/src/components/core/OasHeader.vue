<template>
  <v-app-bar
    app
    short
    elevate-on-scroll
    :color="$vuetify.theme.dark ? '#121212' : 'white'"
  >
    <img v-if="customerLogo == null"
      :src="require(`@shopworx/assets/logo/${logoName}.png`)"
      contain
      class="mr-4"
      height="38"
    />
    <img v-else
      :src="customerLogo"
      contain
      class="mr-4"
      height="38"
    />
    <v-toolbar-title
      :class="$vuetify.breakpoint.mdAndUp
        ? 'headline font-weight-medium'
        : 'title pl-0'"
    >
      <portal-target name="app-header"></portal-target>
    </v-toolbar-title>
    <template #extension v-if="extendedHeader">
      <portal-target name="app-extension" slim />
    </template>
    <v-spacer></v-spacer>
    <div v-if="assetKey">
      <oas-set-context v-if="isContextSet" />
    </div>
    <template>
      <oas-help />
      <v-btn
        class="primary"
        @click="$emit('toggle-drawer')"
      >
        <v-icon left>mdi-apps</v-icon>
        Apps
      </v-btn>
    </template>
  </v-app-bar>
</template>

<script>
import {
  mapState,
  mapGetters,
  mapActions,
  mapMutations,
} from 'vuex';
import OasHelp from '@/components/util/OasHelp.vue';
import OasSetContext from '@/components/util/OasSetContext.vue';

export default {
  name: 'OasHeader',
  data() {
    return {
      customerLogo: null,
    };
  },
  components: {
    OasHelp,
    OasSetContext,
  },
  async created() {
    this.getCustomerLogo();
  },
  computed: {
    ...mapState('helper', ['extendedHeader', 'isContextSet', 'assetKey']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText']),
    ...mapMutations('helper', ['setCustomerLogo']),
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
  },
  methods: {
    ...mapActions('file', ['downloadMedia']),
    async getCustomerLogo() {
      try {
        const url = '/server/downloadfile/image/customerlogo/png';
        const success = await this.downloadMedia(url);
        debugger;
        if (success) {
          this.customerLogo = window.URL.createObjectURL(success);
          this.setCustomerLogo(this.customerLogo);
          console.log(window.URL.createObjectURL(success));
        }
      } catch (e) {
        console.log('No customer logo found');
      }
    },
  },
};
</script>

<style>
.v-toolbar .v-toolbar__extension {
  z-index: -1;
}
</style>
