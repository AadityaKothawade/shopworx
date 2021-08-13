<template>
  <div class="left-top text-body-1">
    <p class="sub-tittle d-flex justify-space-between px-2">
      <span>{{ "Status" }}</span>
    </p>
    <v-row justify="space-between" class="px-8" no-gutters>
      <v-col cols="3" class="d-flex flex-column align-center text-center">
        <span class="my-2">Operation</span>
        <div class="width100 text-h5 using radius-top">
          {{ status.available }}
        </div>
        <div class="width100 text-h5 notusing radius-bottom">
          {{ status.unavailable }}
        </div>
      </v-col>
      <v-col cols="3" class="d-flex flex-column align-center text-center">
        <span class="my-2">Running</span>
        <div class="width100 text-h5 running radius-top">
          {{ machines.filter((item) => item.machinestatus === "UP").length }}
        </div>
        <div class="width100 text-h5 alarm radius-bottom" style="color: #fff">
          {{ machines.filter((item) => item.machinestatus !== "UP").length }}
        </div>
      </v-col>
      <v-col cols="3" class="d-flex flex-column align-center text-center">
        <span class="my-2">Maintenance</span>
        <div class="width100 text-h5 running radius-top">
          {{ taskstatus.machinequantity || "0" }}
        </div>
        <div class="width100 text-h5 warn radius-bottom">
          {{ taskstatus.delayedmachinequantity || "0" }}
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'LeftTop',
  data() {
    return {};
  },
  computed: {
    ...mapState('maintenanceDashboard', ['reportData1', 'reportData2', 'reportData5']),
    status() {
      return this.reportData1.status;
    },
    taskstatus() {
      return this.reportData2.taskstatus;
    },
    machines() {
      return this.reportData5.machines;
    },
  },
};
</script>
<style lang="scss" scoped>
.left-top {
  .row {
    height: 138px;
    > .col {
      border-radius: 5px;
      overflow: hidden;
    }
  }
  .width100 {
    height: 40px;
    color: #000;
    font-weight: 700;
    line-height: 40px;
  }
  .radius-top {
    border-radius: 5px 5px 0 0;
  }
  .radius-bottom {
    border-radius: 0 0 5px 5px;
  }
}
</style>
