<template>
  <v-row>
    <v-col cols="6" class="py-0">
      <div class="title white--text primary pl-2">
        Inflation Queue
      </div>
      <inflation-queue />
    </v-col>
    <v-col cols="6" class="py-0">
      <v-col cols="12" class="pa-0">
        <div class="title white--text primary pl-2">
          Deflation Queue
        </div>
        <deflation-queue />
      </v-col>
      <v-col cols="12" class="px-0">
        <div class="title white--text primary pl-2">
          Tires to be produced Queue
        </div>
        <pending-queue />
      </v-col>
    </v-col>
  </v-row>
</template>

<script>
import { mapActions } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import InflationQueue from '../components/InflationQueue.vue';
import DeflationQueue from '../components/DeflationQueue.vue';
import PendingQueue from '../components/PendingQueue.vue';

export default {
  name: 'TreadRolling',
  components: {
    InflationQueue,
    DeflationQueue,
    PendingQueue,
  },
  async created() {
    await this.getBusinessTime();
    this.fetchQueueData();
    if (!this.startUp) {
      this.startUp = true;
      this.refreshPlan();
    }
  },
  computed: {
    notFoundIllustration() {
      return this.$vuetify.theme.dark ? 'not-found-dark' : 'not-found-light';
    },
  },
  beforeDestroy() {
    clearTimeout(this.timeoutInterval);
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('treadRolling', ['fetchQueueData']),
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(new Date(datetime), 'MMM d, HH:mm');
      }
      return '-';
    },
    async refreshPlan() {
      await this.fetchQueueData();
      clearTimeout(this.timeoutInterval);
      this.timeoutInterval = setTimeout(() => {
        this.refreshPlan();
      }, 30 * 1000);
    },
  },
};
</script>
