<template>
  <v-dialog
    persistent
    scrollable
    v-model="dialog"
    max-width="500px"
    transition="dialog-transition"
  >
    <template #activator="{ on, attrs }">
      <slot :on="on" :attrs="attrs"></slot>
    </template>
    <v-card>
      <v-card-title class="title font-weight-regular justify-space-between">
        Green Tire Request
        <v-btn icon @click="dialog = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-text-field
          disabled
          outlined
          class="mt-1"
          :value="plan.partname"
          label="PID Description"
        ></v-text-field>
        <v-text-field
          disabled
          outlined
          :value="plan.partnumber"
          label="PID"
        ></v-text-field>
        <v-text-field
          outlined
          type="number"
          hide-details="auto"
          suffix="mins"
          :disabled="loading"
          v-model.number="readyTime"
          :rules="gtreadytimeRules"
          autocomplete="off"
          label="GT Ready Time"
        ></v-text-field>
      </v-card-text>
      <v-card-actions>
        <v-btn
          block
          :disabled="!readyTime"
          color="primary"
          :loading="loading"
          class="text-none"
          @click="createRequest"
        >
          Add Green Tire Request
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'CreateTireRequest',
  props: ['plan'],
  data() {
    return {
      dialog: false,
      loading: false,
      readyTime: 0,
    };
  },
  computed: {
    gtreadytimeRules() {
      return [
        (v) => !!v || 'Required',
        (v) => (v && v <= 1000) || 'Add number less than 1000',
        (v) => (v && this.countdecimal <= 2) || 'Enter number less then 2 decimal places',
      ];
    },
    countdecimal() {
      if (Math.floor(this.readyTime) === this.readyTime) {
        return 0;
      }
      return this.readyTime.toString().split('.')[1].length || 0;
    },
  },
  methods: {
    ...mapActions('curing', ['createPlan', 'updatePlan']),
    async createRequest() {
      this.loading = false;
      const readyTimeInMs = this.readyTime * 60000;
      const payload = {
        curingplan: this.plan.planid,
        machinename: this.plan.treadmachine,
        requestedtime: new Date().getTime(),
        scheduledstart: new Date().getTime() + readyTimeInMs,
        assetid: 7,
      };
      const plan = await Promise.all([
        this.createPlan(payload),
        this.updatePlan({
          // eslint-disable-next-line no-underscore-dangle
          id: this.plan._id,
          payload: {
            requestedtime: new Date().getTime(),
            treadscheduledstart: new Date().getTime() + readyTimeInMs,
          },
        }),
      ]);
      this.$emit('on-create', plan[0]);
      this.dialog = false;
      this.loading = true;
    },
  },
};
</script>
