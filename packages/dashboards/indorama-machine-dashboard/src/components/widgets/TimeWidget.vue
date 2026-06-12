<template>
  <v-card
    flat
    class="tw-card"
    :class="error ? 'error' : 'secondary'"
    style="height:100%; border-radius:10px;"
  >
    <div class="tw-body">
      <template v-if="!error">
        <v-icon class="tw-icon">{{ $vuetify.icons.clock }}</v-icon>
        <div class="tw-text-block">
          <div class="tw-date">{{ dateStr }}</div>
          <div class="tw-time">{{ timeStr }}<span class="tw-shift"> | {{ shift }}</span></div>
        </div>
      </template>
      <span v-else class="tw-error">{{ error }}</span>
    </div>
  </v-card>
</template>

<script>
import moment from 'moment';
import { mapState } from 'vuex';

export default {
  name: 'TimeWidget',
  props: { widgetData: { type: Object, required: true } },
  computed: {
    ...mapState('indoramaMachineDashboard/dashboard', [
      'error', 'serverTime', 'currentShift',
    ]),
    shift() {
      return (this.currentShift && this.currentShift.shiftdescription) || '';
    },
    dateStr() {
      return moment(this.serverTime || Date.now()).format('DD MMM YYYY');
    },
    timeStr() {
      return moment(this.serverTime || Date.now()).format('hh:mm A');
    },
  },
};
</script>

<style>
.tw-card {
  display: flex;
  align-items: stretch;
}

.tw-body {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  padding: 0 14px;
  gap: 10px;
  overflow: hidden;
  box-sizing: border-box;
}

.tw-icon {
  color: rgba(255,255,255,0.8) !important;
  font-size: 20px !important;
  flex-shrink: 0;
}

.tw-text-block {
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  line-height: 1.25;
}

.tw-date {
  color: rgba(255,255,255,0.7);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tw-time {
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.3px;
}

.tw-shift {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255,255,255,0.8);
}

.tw-error {
  color: white;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
