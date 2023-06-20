<template>
  <portal to="app-extension">
    <v-toolbar
      flat
      dense
      :color="$vuetify.theme.dark ? '#121212': ''"
    >
      <v-spacer></v-spacer>
      <div class="mt-1">
        <span class="title" v-if="$vuetify.breakpoint.smAndUp">
          <!-- {{ machine }} | {{ shift }} - {{ date }} -->
        </span>
      </div>
      <v-btn
        icon
        small
        outlined
        class="ml-2"
        @click="toggleDrawer(true)"
      >
        <v-icon small v-if="!drawer">mdi-filter-variant</v-icon>
        <v-icon small v-else>mdi-check</v-icon>
      </v-btn>
    </v-toolbar>
  </portal>
</template>

<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'SOPToolbar',
  data() {
    return {
      edit: false,
    };
  },
  computed: {
    ...mapState('sop', ['drawer']),
  },
  methods: {
    ...mapMutations('sop', ['toggleDrawer']),
  },
};
</script>
