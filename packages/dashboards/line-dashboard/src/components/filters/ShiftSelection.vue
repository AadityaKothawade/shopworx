<template>
  <v-select
    dense
    outlined
    return-object
    item-text="name"
    :label="label"
    v-model="shift"
    :items="shifts"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapMutations,
} from 'vuex';

export default {
  name: 'ShiftSelection',
  props: {
    label: {
      type: String,
    },
  },
  computed: {
    ...mapState('lineDashboard', ['shifts', 'selectedShift']),
    shift: {
      get() {
        return this.selectedShift;
      },
      set(shift) {
        this.setSelectedShift(shift);
      },
    },
  },
  methods: {
    ...mapMutations('lineDashboard', ['setSelectedShift']),
  },
};
</script>
