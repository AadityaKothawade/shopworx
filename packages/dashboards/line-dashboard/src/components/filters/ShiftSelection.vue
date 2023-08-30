<template>
  <v-select
    dense
    outlined
    item-value="name"
    item-text="name"
    :label="label"
    v-model="shift"
    :items="shiftList"
    multiple
  >
    <template v-slot:selection="{ item, index }">
      <span v-if="index === 0">
        <span>{{ item }}</span>
      </span>
      <span
        v-if="index === 1"
        class="text-caption"
      >
        (+{{ shift.length - 1 }})
      </span>
    </template>
  </v-select>
</template>

<script>
import {
  mapGetters,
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
    ...mapGetters('lineDashboard', ['shiftList']),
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
