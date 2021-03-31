<template>
  <div class="clock">
    <h1 style="font-size: 1vw;">
      {{ data.title }}
    </h1>
    <time style="font-size: 3vw">
      {{ time }}
    </time>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'clock-widget',
  props: ['data'],
  data() {
    return {
      time: '',
    };
  },
  mounted() {
    this.updateTime();
    setInterval(this.updateTime, 1000);
  },
  methods: {
    updateTime() {
      const date = new Date();
      this.time = this.zeroBefore(date.getHours(), 2) + ':' + this.zeroBefore(date.getMinutes(), 2);
    },
    zeroBefore(num, digit) {
      var zero = '';
      for(var i = 0; i < digit; i++) {
        zero += '0';
      }
      // console.log(digit);
      return (zero + num).slice(-digit);
    }
  }
};
</script>
<style>
.clock {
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