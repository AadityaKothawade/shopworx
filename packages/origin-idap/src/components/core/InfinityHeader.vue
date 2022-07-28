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
      <infinity-search />
      <origin-set-context v-if="isContextSet" />
      <infinity-insights />
      <infinity-help />
      <infinity-account />
    </template>
  </v-app-bar>
</template>

<script>
import { mapState } from 'vuex';
import InfinityAccount from '@/components/util/InfinityAccount.vue';
import InfinityHelp from '@/components/util/InfinityHelp.vue';
import InfinityInsights from '@/components/util/InfinityInsights.vue';
import InfinitySearch from '@/components/util/InfinitySearch.vue';
import OriginSetContext from '@/components/util/OriginSetContext.vue';

export default {
  name: 'InfinityHeader',
  components: {
    InfinityAccount,
    InfinityHelp,
    InfinityInsights,
    InfinitySearch,
    OriginSetContext,
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('helper', ['extendedHeader']),
    isContextSet() {
      return this.me;
    },
  },
};
</script>

<style>
.v-toolbar .v-toolbar__extension {
  z-index: -1;
}
</style>
