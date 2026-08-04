<template>
  <v-card
    flat
    :class="isDark ? 'secondary' : 'primary'"
    dark
    rounded="lg"
  >
    <v-card-title primary-title>
      {{ line }} <span v-if="trial" class="ml-2">(Trial plan)</span>
      <v-spacer></v-spacer>
      <v-chip
        label
        :color="getPlanStatus(status).color"
      >
        {{ $t(`planning.${getPlanStatus(status).text}`) }}
      </v-chip>
    </v-card-title>
    <v-card-text>
      <template v-if="status === 'notStarted'">
        <div class="mt-4">
        {{ $t('assemblyPlanning.scheduledStart') }}
        </div>
        <div class="title white--text">
          {{ scheduledstart }}
        </div>
        <div class="mt-4">
        {{ $t('assemblyPlanning.scheduledEnd') }}
        </div>
        <div class="title white--text">
          {{ scheduledend }}
        </div>
      </template>
      <template v-else-if="status === 'inProgress'">
        <div class="mt-4">
        {{ $t('assemblyPlanning.actualStart') }}
        </div>
        <div class="title white--text">
          {{ actualstart }}
        </div>
        <div class="mt-4">
        {{ $t('assemblyPlanning.scheduledEnd') }}
        </div>
        <div class="title white--text">
          {{ scheduledend }}
        </div>
      </template>
      <template v-else>
        <div class="mt-4">
        {{ $t('assemblyPlanning.actualStart') }}
        </div>
        <div class="title white--text">
          {{ actualstart }}
        </div>
        <div class="mt-4">
        {{ $t('assemblyPlanning.actualEnd') }}
        </div>
        <div class="title white--text">
          {{ actualend }}
        </div>
      </template>
      <v-row class="mt-4">
        <v-col cols="4" class="py-0">
          <div>
        {{ $t('assemblyPlanning.planCt') }}
          </div>
          <div class="title white--text">
            {{ planCt }} {{ $t('assemblyPlanning.secs') }}
          </div>
        </v-col>
        <v-col cols="4" class="py-0">
          <div>
        {{ $t('assemblyPlanning.standardCt') }}
          </div>
          <div class="title white--text">
            {{ standardCt }} {{ $t('assemblyPlanning.secs') }}
          </div>
        </v-col>
        <v-col cols="4" class="py-0">
          <div>
        {{ $t('assemblyPlanning.averageCt') }}
          </div>
          <div class="title white--text">
            {{ averageCt }} {{ $t('assemblyPlanning.secs') }}
          </div>
        </v-col>
        <v-col cols="4">
          <div>
            {{ $t('assemblyPlanning.runtime') }}
          </div>
          <div class="title white--text">
            {{ runtime }}
          </div>
        </v-col>
        <v-col cols="4" v-if="purgedShots">
          <div>
            {{ $t('assemblyPlanning.purgedShots') }}
          </div>
          <div class="title white--text">
            {{ purgedShots }}
          </div>
        </v-col>
        <v-col cols="4" v-if="purgedRuntime">
          <div>
            {{ $t('assemblyPlanning.purgedRuntime') }}
          </div>
          <div class="title white--text">
            {{ purgedRuntimeText }}
          </div>
        </v-col>
        <v-col cols="4" v-if="isPress">
          <div>
            {{ $t('assemblyPlanning.strokes') }}
          </div>
          <div class="title white--text">
            {{ strokes }}
          </div>
        </v-col>
      </v-row>
      <div v-for="(p, n) in selectedPlan" :key="n" class="mt-4">
        <v-progress-linear
          :height="25"
          class="mt-1"
          :color="isDark ? 'primary' : 'secondary'"
          :value="(p.actualquantity / p.plannedquantity) * 100"
        >
          <div
            class="d-inline-block text-truncate font-weight-medium mr-auto ml-2"
            style="max-width: 65%"
            :title="p.partname"
          >
            {{ p.partname }}
          </div>
          <span class="float-right font-weight-medium mr-2">
            {{ p.actualquantity || 0 }}/{{ p.plannedquantity }}
          </span>
        </v-progress-linear>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'RejectionPareto',
  inject: ['theme'],
  data() {
    return {
      loading: false,
      standardMatrix: [],
    };
  },
  computed: {
    ...mapState('assemblyPlanning', ['selectedPlan', 'machines']),
    ...mapGetters('assemblyPlanning', ['selectedAsset', 'planStatus']),
    ...mapGetters('helper', ['locale']),
    isPress() {
      let result = false;
      if (this.selectedPlan[0] && this.selectedPlan[0].assetid) {
        result = this.selectedAsset(this.selectedPlan[0].assetid) === 'press';
      }
      return result;
    },
    isDark() {
      return this.theme.isDark;
    },
    status() {
      return this.selectedPlan[0].status;
    },
    trial() {
      return this.selectedPlan[0].trial;
    },
    part() {
      return this.selectedPlan[0].partname;
    },
    line() {
      return this.selectedPlan[0].linename;
    },
    productionMachineName() {
      const planMachines = new Set(
        (this.selectedPlan[0].machinedetails || [])
          .flatMap((detail) => [detail.machinename, detail.machinecode])
          .filter(Boolean)
          .map((value) => String(value)),
      );
      if (!planMachines.size || !(this.machines && this.machines.length)) {
        return '';
      }
      const productionMachine = this.machines.find((machine) => {
        const isProduction = machine?.isproduction === true
          || machine?.isproduction === 'true'
          || machine?.isproduction === 1
          || machine?.isproduction === '1'
          || machine?.isProduction === true
          || machine?.isProduction === 'true'
          || machine?.isProduction === 1
          || machine?.isProduction === '1'
          || machine?.production === true
          || machine?.production === 'true'
          || machine?.production === 1
          || machine?.production === '1';
        if (!isProduction) {
          return false;
        }
        return [machine?.machinename, machine?.machinecode]
          .filter(Boolean)
          .map((value) => String(value))
          .some((value) => planMachines.has(value));
      });
      if (!productionMachine) {
        return '';
      }
      return productionMachine.machinename || productionMachine.machinecode || '';
    },
    scheduledstart() {
      return this.getFormattedDate(this.selectedPlan[0].scheduledstart);
    },
    scheduledend() {
      return this.getFormattedDate(this.selectedPlan[0].scheduledend);
    },
    actualstart() {
      return this.getFormattedDate(this.selectedPlan[0].actualstart);
    },
    actualend() {
      return this.getFormattedDate(this.selectedPlan[0].actualend);
    },
    equipment() {
      return this.selectedPlan[0].moldname || this.selectedPlan[0].toolname;
    },
    standardCt() {
      return this.standardMatrix.reduce((acc, cur) => {
        acc += +cur.stdcycletime;
        return acc;
      }, 0);
    },
    planCt() {
      return this.selectedPlan[0].machinedetails.reduce((acc, cur) => {
        acc += +cur.stdcycletime;
        return acc;
      }, 0);
    },
    strokes() {
      return this.selectedPlan[0].strokes;
    },
    averageCt() {
      return this.selectedPlan[0].averagecycletime || 0;
    },
    purgedShots() {
      return this.selectedPlan[0].purged;
    },
    purgedRuntime() {
      return this.selectedPlan[0].purgedruntime;
    },
    purgedRuntimeText() {
      if (this.purgedRuntime) {
        const d = Number(this.purgedRuntime / 1000);
        const h = Math.floor(d / 3600);
        const m = Math.floor((d % 3600) / 60);
        const s = Math.floor((d % 3600) % 60);
        return `${h}:${m}:${s}`;
      }
      return '00:00:00';
    },
    runtime() {
      const { runtime } = this.selectedPlan[0];
      if (runtime) {
        const d = Number(runtime / 1000);
        const h = Math.floor(d / 3600);
        const m = Math.floor((d % 3600) / 60);
        const s = Math.floor((d % 3600) % 60);
        return `${h}:${m}:${s}`;
      }
      return '00:00:00';
    },
  },
  async created() {
    this.loading = true;
    const partMatrixList = await this.fetchPartMatrix({ partname: this.part });
    this.standardMatrix = partMatrixList.filter((matrix) => (
      matrix.partname === this.part
      && matrix.linename === this.line
    ));
    if (this.status !== 'notStarted') {
      const reportData = await this.getReportData('plansummary');
      for (let i = 0; i < this.selectedPlan.length; i += 1) {
        for (let j = 0; j < reportData.length; j += 1) {
          if (this.selectedPlan[i].partname === reportData[j].partname) {
            const payload = {
              ...this.selectedPlan[i],
              ...reportData[j],
            };
            this.setPlanView({ index: i, payload });
          }
        }
      }
    }
    this.loading = false;
  },
  methods: {
    ...mapMutations('assemblyPlanning', ['setPlanView']),
    ...mapActions('assemblyPlanning', ['getReportData', 'fetchPartMatrix']),
    getPlanStatus(status) {
      return this.planStatus(status);
    },
    getFormattedDate(datetime) {
      return formatDate(
        new Date(datetime),
        'MMM d, HH:mm',
        { locale: this.locale },
      );
    },
  },
};
</script>
