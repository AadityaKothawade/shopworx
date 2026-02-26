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
    ...mapActions('curing', ['updateTreadPlan']),
    async createRequest() {
      this.loading = false;
      const readyTimeInMs = this.readyTime * 60000;
      // get current tread plan and update it with requested time
      const payload = {
        treadmachine: this.plan.treadmachine,
        requestedtime: new Date().getTime(),
        treadscheduledstart: new Date().getTime() + readyTimeInMs,
        curingplan: this.plan.planid,
        assetid: 7,
        status: 'inProgress',
        machinename: this.plan.machinename,
        partnumber: this.plan.partnumber,
        moldnumber: this.plan.moldnumber,
        plannedquantity: this.plan.plannedquantity,
        scheduledstart: new Date().getTime() + readyTimeInMs,
        partname: this.plan.partname,
        color: this.plan.color,
        carcasscode: this.plan.carcasscode,
        carcassminweight: this.plan.carcassminweight,
        carcassmaxweight: this.plan.carcassmaxweight,
        gtcode: this.plan.gtcode,
        gtminweight: this.plan.gtminweight,
        gtmaxweight: this.plan.gtmaxweight,
        gtavgweight: this.plan.gtavgweight,
        trweight: this.plan.trweight,
        compoundtype: this.plan.compoundtype,
        compoundcolor: this.plan.compoundcolor,
        moldname: this.plan.moldname,
        curingtime: this.plan.curingtime,
        handlingtime: this.plan.handlingtime,
        moldcategory: this.plan.moldcategory,
      };
      const query = `&query=curingplan=="${this.plan.planid}"`;

      const plan = await this.updateTreadPlan({ query, payload });

      this.$emit('on-create', plan);
      this.dialog = false;
      this.loading = true;
    },
  },
};
</script>
