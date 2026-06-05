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
  name: 'SlideInterval',
  data() {
    return {
    };
  },
  computed: {
    ...mapState('cellwiseProductionDashboard', ['intervalTime']),
    queries() {
      const locationurl = window.location.href;
      // eslint-disable-next-line
      const [hash, query] = locationurl.split('#')[1].split('?');
      const obj = Object.fromEntries(new URLSearchParams(query));
      return obj;
    },
    interval: {
      get() {
        return this.intervalTime;
      },
      set(val) {
        this.setSelectedTime(val);
      },
    },
  },
  mounted() {
    if (this.queries && this.queries.slideinterval) {
      this.setSlideFromQuery(parseInt(this.queries.slideinterval, 10));
    } else {
      this.setSelectedTime(10);
    }
  },
  methods: {
    ...mapMutations('cellwiseProductionDashboard', ['setIntervalTime']),
    setSlideFromQuery(value) {
      if (value) {
        this.setIntervalTime(value);
      } else {
        this.setSelectedTime(this.intervalTime);
      }
    },
    setSelectedTime(val) {
      const query = {
        ...this.queries,
        slideinterval: val,
      };
      this.setIntervalTime(val);
      this.$router.push({ query });
      // this.$router.replace({ query });
    },
  },
};
</script>
