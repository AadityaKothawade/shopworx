<template>
  <div class="text-widget">
    <div
      style="height: 100%;"
      :style="`font-size: calc(${scale} * 1rem);`"
      class="d-flex justify-space-between align-center px-2"
    >
      <div
        style="height: 100%;"
        class="d-flex align-center"
      >
        <img
          style="height: 80%;"
          class="mr-2 ml-0 mt-1 mb-3"
          :src="require(`@shopworx/assets/logo/${shopworxLogo}.png`)"
        />
        {{ data.title }}
      </div>
      <div class="d-flex">
        <div v-if="data.config.showDate" class="mx-1">
          {{ date }}
          <span v-if="data.config.showTime || data.config.showShift">|</span>
        </div>
        <div v-if="data.config.showTime" class="mx-1">
          {{ time }}
          <span v-if="data.config.showShift">|</span>
        </div>
        <div v-if="data.config.showShift" class="mx-1">Shift 1</div>
      </div>
    </div>
  </div>
</template>

<script>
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
    shopworxLogo() {
      return this.$vuetify.theme.dark
        ? 'shopworx-dark'
        : 'shopworx-light';
    },
  },

  mounted() {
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
<style>
.text-widget {
  width: 100%;
  height: 100%;
  padding: 5px;
  overflow: hidden;
  background: #fff;
  border-radius: .5rem;
  box-shadow:
    0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%),
    0px 1px 5px 0px rgb(0 0 0 / 12%);
}
</style>