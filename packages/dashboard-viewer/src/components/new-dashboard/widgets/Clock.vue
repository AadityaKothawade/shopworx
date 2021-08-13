<template>
  <div>
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }}
    </h1>
    <time
      style="display: block; margin-left: -4px;"
      :style="`font-size: calc(${scale} * 2.2rem); margin-bottom: calc(${scale} * 4px);`"
    >
      {{ time }}<span
        v-if="data.config.clocktype === '12'"
        :style="`font-size: calc(${scale} * 1.5rem);`"
        >{{ ampm }}
      </span>
    </time>
    <time
      :style="`font-size: calc(${scale} * 1rem); line-height: calc(${scale} * 1)`"
      v-if="data.config.showDate"
    >
      <span
        style="display: block;"
        :style="`font-size: calc(${scale} * 1rem);`"
      >
        {{ day }}
      </span>
      {{ date }}
    </time>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'clock-widget',
  props: ['data', 'scale'],
  data() {
    return {
      time: '',
      ampm: '',
      date: '',
      day: '',
    };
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
