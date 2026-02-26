<template>
  <v-card flat dark>
    <v-card-title> Tires to be produced </v-card-title>
    <v-card-text>
      <div v-for="(p, n) in plans" :key="n">
        <create-tire-request
          :plan="p"
          @on-create="onRequestCreated($event, n)"
          #default="{ on, attrs }"
        >
          <v-btn
            outlined
            v-on="on"
            small
            :disabled="!!p.requestedtime"
            v-bind="attrs"
            class="text-none white--text mb-1"
          >
            {{ p.partnumber }}
            <span v-if="p.requestedtime" class="ml-2">
              GT requested at:
              {{ getFormattedDate(p.requestedtime) }}
            </span>
          </v-btn>
        </create-tire-request>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import CreateTireRequest from './CreateTireRequest.vue';

export default {
  name: 'PendingQueue',
  props: ['plan'],
  components: {
    CreateTireRequest,
  },
  data() {
    return {
      plans: [],
    };
  },
  async created() {
    this.plans = await this.fetchPendingMachinePlans({
      machinename: this.plan.machinename,
      planid: this.plan.planid,
    });
  },
  methods: {
    ...mapActions('curing', ['fetchPendingMachinePlans']),
    onRequestCreated(plan, n) {
      this.$set(this.plans, n, {
        ...this.plans[n],
        requestedtime: plan.requestedtime,
      });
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
