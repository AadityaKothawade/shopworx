<template>
  <div>
    <div>
      AUTO SLIDE ({{ interval }} sec)
    </div>
    <v-slider
      v-model="interval"
      min="1"
    />
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'Stations',
  data() {
    return {
    };
  },
  computed: {
    ...mapState('sopDashboard', ['intervalTime']),
    interval: {
      get() {
        return this.intervalTime;
      },
      set(val) {
        this.setInterval(val);
      },
    },
  },
  methods: {
    ...mapMutations('sopDashboard', ['setInterval']),
  },
};
</script>
