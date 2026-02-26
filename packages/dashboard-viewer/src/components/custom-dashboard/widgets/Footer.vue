<template>
  <div
    style="height: 100%;"
    :style="`font-size: calc(${scale} * 1rem);`"
    class="d-flex justify-space-between align-center px-3"
  >
    <div
      style="height: 100%; font-weight: 600;"
      class="d-flex align-center"
    >
       <img
          :alt="altText"
          style="height: 80%;"
          class="mr-2 ml-0"
          :src="`/assets/logo/${logoName}.png`"
          v-if="!isMobile"
        />
      {{ data.title }}
    </div>
    <div class="d-flex align-center">
      <div v-if="data.config.showDate">
        {{ date }}
      </div>
      <div v-if="data.config.showDate" class="px-2">
        <template v-if="data.config.showTime || data.config.showShift">|</template>
      </div>
      <div v-if="data.config.showTime">
        {{ time }}
      </div>
      <div v-if="data.config.showTime" class="px-2">
        <template v-if="data.config.showShift">|</template>
      </div>
      <div v-if="data.config.showShift">
        {{ currentShift }}
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
/* eslint-disable */
export default {
  name: 'footer-widget',
  props: ['data', 'scale'],

  data() {
    return {
      time: '',
      ampm: '',
      date: '',
      day: '',
    };
  },

  computed: {
    ...mapState('helper', ['currentShift']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText']),
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
    altText() {
      return `${this.primaryLogo.name} logo`;
    },
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },

  async mounted() {
    this.updateTime();
    setInterval(this.updateTime, 1000);
  },

  methods: {
    updateTime() {
      const today = new Date();
      var hours = today.getHours();
      var minutes = today.getMinutes();
      const month = today.toLocaleString('default', { month: 'short' });
      const date = today.getDate();
      const year = today.getFullYear();
      this.day = today.toLocaleString('default', { weekday: 'long' });
      this.date = `${date} ${month} ${year}`;

      if (this.data.config.clocktype === '12') {
        var ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12;
        hours = hours ? hours : 12;
        this.time = this.zeroBefore(hours) + ':' + this.zeroBefore(minutes);
        this.ampm = ampm;
      } else {
        this.time = this.zeroBefore(hours) + ':' + this.zeroBefore(minutes);
      }
    },
    zeroBefore(value) {
      return value < 10 ? '0' + value : value;
    },
  }
};
</script>