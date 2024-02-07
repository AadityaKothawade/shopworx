<template>
  <div :style="getBGColors(color)">
    <v-row class="py-3">
      <v-flex class="text-center py-2">{{ station }}</v-flex>
    </v-row>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'LabelCard',
  props: {
    station: {
      type: String,
    },
    color: {
      type: String,
    },
  },
  computed: {
    ...mapState('tacoProductionDashboard', ['currentShift']),
  },
  methods: {
    getBGColors(color) {
      if (color) {
        return { background: color, color: '#000' };
      }
      return { background: '#283B52' };
    },
  },
};
</script>
