<template>
  <v-card flat dark class="mt-2 grey darken-3">
    <v-card-title class="justify-space-between">
      GT Request
      <create-tire-request
        :plan="plan"
        @on-create="onRequestCreated"
        #default="{ on, attrs }"
      >
        <v-btn
          outlined
          v-on="on"
          small
          :disabled="!!requestedTime"
          v-bind="attrs"
          class="text-none white--text"
        >
          <v-icon left>mdi-plus</v-icon>
          Add
        </v-btn>
      </create-tire-request>
    </v-card-title>
    <v-card-text>
      <div>
        Request Submitted at:
        <span v-if="requestedTime">
          {{ getFormattedDate(requestedTime) }}
        </span>
        <span v-else>
          -
        </span>
      </div>
      <div class="title mt-1">
        PID {{ plan.partnumber }}
      </div>
      <div>
        Stock: {{ plan.gtinventory }}
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import CreateTireRequest from './CreateTireRequest.vue';

export default {
  name: 'GtRequest',
  props: ['plan'],
  components: {
    CreateTireRequest,
  },
  data() {
    return {
      requestedTime: null,
    };
  },
  async created() {
    const treadPlan = await this.fetchTreadPlan(this.plan.planid);
    if (treadPlan) {
      this.requestedTime = treadPlan.requestedtime;
    }
  },
  methods: {
    ...mapActions('curing', ['fetchTreadPlan']),
    onRequestCreated(plan) {
      console.log(plan);
      this.requestedTime = plan.requestedtime;
    },
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(
          new Date(datetime),
          'HH:mm:ss',
        );
      }
      return '-';
    },
  },
};
</script>
