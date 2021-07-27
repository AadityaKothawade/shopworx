<template>
  <v-app-bar
    app
    short
    clipped-left
    elevate-on-scroll
    :color="$vuetify.theme.dark ? '#121212' : 'white'"
  >
    <img
      :src="require(`@shopworx/assets/logo/${logoName}.png`)"
      contain
      class="mb-2 mr-4"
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
    <template v-if="$vuetify.breakpoint.mdAndUp">
      <!-- <oas-search />
      <oas-insights /> -->
      <oas-help />
      <oas-account />
    </template>
  </v-app-bar>
</template>

<script>
import { mapState } from 'vuex';
import OasAccount from '@/components/util/OasAccount.vue';
import OasHelp from '@/components/util/OasHelp.vue';
/* import OasInsights from '@/components/util/OasInsights.vue';
import OasSearch from '@/components/util/OasSearch.vue'; */

export default {
  name: 'OasHeader',
  components: {
    OasAccount,
    OasHelp,
    /* OasInsights,
    OasSearch, */
  },
  computed: {
    ...mapState('helper', ['extendedHeader']),
    logoName() {
      return this.$vuetify.theme.dark
        ? 'shopworx-dark'
        : 'shopworx-light';
    },
  },
};
</script>

<style>
.v-toolbar .v-toolbar__extension {
  z-index: -1;
}
</style>
