<template>
  <v-switch
    v-model="multipleSelection"
    class="ma-0"
    v-if="$vuetify.breakpoint.smAndUp"
    :label="
      this.multipleSelection
        ? $t('manpower.disableAssignment')
        : $t('manpower.enableAssignment')
    "
  ></v-switch>
</template>

<script>
import { mapMutations, mapState } from 'vuex';

export default {
  name: 'ToggleSelection',
  computed: {
    ...mapState('manpowerLog', ['toggleSelection']),
    multipleSelection: {
      get() {
        return this.toggleSelection;
      },
      set(val) {
        this.setToggleSelection(val);
      },
    },
  },
  methods: {
    ...mapMutations('manpowerLog', ['setToggleSelection']),
  },
};
</script>
