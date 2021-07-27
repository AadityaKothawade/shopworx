<template>
  <v-app-bar
    app
    short
    clipped-right
    elevate-on-scroll
    :color="$vuetify.theme.dark ? '#121212' : 'white'"
  >
    <v-app-bar-nav-icon
      v-if="$vuetify.breakpoint.mdAndDown"
      @click="$emit('toggle-drawer')"
    ></v-app-bar-nav-icon>
    <v-btn
      icon
      v-else-if="$vuetify.breakpoint.smAndDown && $route.params.id"
      @click="$router.back()"
    >
      <v-icon v-text="'$left'"></v-icon>
    </v-btn>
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
  },
};
</script>

<style>
.v-toolbar .v-toolbar__extension {
  z-index: -1;
}
</style>
