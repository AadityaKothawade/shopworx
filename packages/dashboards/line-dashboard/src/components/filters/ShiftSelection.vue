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
    <template v-slot:prepend-item>
      <v-list-item
        ripple
        @mousedown.prevent
        @click="toggle"
      >
        <v-list-item-action>
          <v-icon :color="shift.length > 0 ? 'indigo darken-4' : ''">
            {{ icon }}
          </v-icon>
        </v-list-item-action>
        <v-list-item-content>
          <v-list-item-title>
            Select All
          </v-list-item-title>
        </v-list-item-content>
      </v-list-item>
    </template>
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
    selectedAllShift() {
      return this.shift.length === this.shiftList.length;
    },
    selectedSomeShift() {
      return this.shift.length > 0 && !this.selectedAllShift;
    },
    icon() {
      if (this.selectedAllShift) return 'mdi-close-box';
      if (this.selectedSomeShift) return 'mdi-minus-box';
      return 'mdi-checkbox-blank-outline';
    },
  },
  methods: {
    ...mapMutations('lineDashboard', ['setSelectedShift']),
    toggle() {
      this.$nextTick(() => {
        if (this.selectedAllShift) {
          this.shift = [];
        } else {
          this.shift = this.shiftList.slice();
        }
      });
    },
  },
};
</script>
