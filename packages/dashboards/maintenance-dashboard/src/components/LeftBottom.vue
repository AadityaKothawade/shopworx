<template>
  <div class="left-bottom text-body-1">
    <p class="sub-tittle d-flex justify-space-between px-2">
      <span>{{'Alerts'}} (Total: {{delayedtask.length}})</span>
    </p>
    <v-carousel
      cycle
      height="500px"
      hide-delimiters
      :interval="20000"
      class="pa-2"
      show-arrows-on-hover
      v-if="delayedtask.length > 0"
    >
      <v-carousel-item v-for="n in carouselitemnum" :key="n">
        <ul>
          <li
          v-for="(item,key) in delayedtask.slice((n-1)*12,12*n)"
          :key="key"
          class="warn  text-truncate fontblack"
          >
          {{`${item.machine} ${item.task} overdue`}}
          </li>
        </ul>
      </v-carousel-item>
    </v-carousel>
    <div v-else class="mt-5 text-center">No maintenance alerts</div>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'LeftTop',
  data() {
    return {
      carouselitemnum: 0,
    };
  },
  computed: {
    ...mapState('maintenanceDashboard', ['reportData2']),
    delayedtask() {
      return this.reportData2.delayedtask;
    },
  },
  created() {
    if (this.delayedtask.length > 0) {
      this.carouselitemnum = Math.ceil(this.delayedtask.length / 12);
    } else {
      this.carouselitemnum = 0;
    }
  },
};
</script>
<style lang="scss" scoped>
.left-bottom{
  position: relative;
  height: 516px;
  ul{
    padding: 0;
    li{
      font-size: 14px;
      border-radius: 2px;
      margin-bottom: 8px;
      padding: 2px;
      text-indent: 5px;
    }
    .fontblack{
      color: #000;
    }
  }
}
</style>
