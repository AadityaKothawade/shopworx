<template>
  <v-card
    flat
    :class="isDark ? 'secondary' : 'primary'"
    dark
    rounded="lg"
  >
    <v-card-title primary-title>
      {{ machine }}
      <v-spacer></v-spacer>
      <v-chip
        label
        :color="getTaskStatus(status).color"
      >
        {{ $t(`maintenanceTask.${getTaskStatus(status).text}`) }}
      </v-chip>
    </v-card-title>
    <v-card-text>
      <div>
        {{ $t('maintenanceTask.equipment') }}
      </div>
      <div class="title white--text">
        {{ equipment }}
      </div>
      <template v-if="status === 'notStarted'">
        <div class="mt-4">
        {{ $t('maintenanceTask.scheduledStart') }}
        </div>
        <div class="title white--text">
          {{ scheduledstart }}
        </div>
        <div class="mt-4">
        {{ $t('maintenanceTask.scheduledEnd') }}
        </div>
        <div class="title white--text">
          {{ scheduledend }}
        </div>
      </template>
      <template v-else-if="status === 'inProgress'">
        <div class="mt-4">
        {{ $t('maintenanceTask.actualStart') }}
        </div>
        <div class="title white--text">
          {{ actualstart }}
        </div>
        <div class="mt-4">
        {{ $t('maintenanceTask.scheduledEnd') }}
        </div>
        <div class="title white--text">
          {{ scheduledend }}
        </div>
      </template>
      <template v-else>
        <div class="mt-4">
        {{ $t('maintenanceTask.actualStart') }}
        </div>
        <div class="title white--text">
          {{ actualstart }}
        </div>
        <div class="mt-4">
        {{ $t('maintenanceTask.actualEnd') }}
        </div>
        <div class="title white--text">
          {{ actualend }}
        </div>
      </template>
      <v-row class="mt-4">
        <v-col cols="4" class="py-0">
          <div>
        {{ $t('maintenanceTask.taskCt') }}
          </div>
          <div class="title white--text">
            {{ taskCt }} {{ $t('maintenanceTask.secs') }}
          </div>
        </v-col>
        <v-col cols="4" class="py-0">
          <div>
        {{ $t('maintenanceTask.standardCt') }}
          </div>
          <div class="title white--text">
            {{ standardCt }} {{ $t('maintenanceTask.secs') }}
          </div>
        </v-col>
        <v-col cols="4" class="py-0">
          <div>
        {{ $t('maintenanceTask.averageCt') }}
          </div>
          <div class="title white--text">
            {{ averageCt }} {{ $t('maintenanceTask.secs') }}
          </div>
        </v-col>
        <v-col cols="4">
          <div>
        {{ $t('maintenanceTask.runtime') }}
          </div>
          <div class="title white--text">
            {{ runtime }}
          </div>
        </v-col>
        <v-col cols="4" v-if="isPress">
          <div>
        {{ $t('maintenanceTask.strokes') }}
          </div>
          <div class="title white--text">
            {{ strokes }}
          </div>
        </v-col>
      </v-row>
      <div v-for="(p, n) in selectedTask" :key="n" class="mt-4">
        <div>
          {{ $t('maintenanceTask.cavity') }}
          <span class="title white--text">{{ p.activecavity}}</span>/{{p.cavity }}
        </div>
        <v-progress-linear
          :height="25"
          class="mt-1"
          :color="isDark ? 'primary' : 'secondary'"
          :value="(p.actualquantity / p.tasknedquantity) * 100"
        >
          <div
            class="d-inline-block text-truncate font-weight-medium mr-auto ml-2"
            style="max-width: 65%"
            :title="p.partname"
          >
            {{ p.partname }}
          </div>
          <span class="float-right font-weight-medium mr-2">
            {{ p.actualquantity || 0 }}/{{ p.tasknedquantity }}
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
      standardMatrix: null,
    };
  },
  computed: {
    ...mapState('maintenanceTask', ['selectedTask']),
    ...mapGetters('maintenanceTask', ['selectedAsset', 'taskStatus']),
    ...mapGetters('helper', ['locale']),
    isPress() {
      let result = false;
      if (this.selectedTask[0] && this.selectedTask[0].assetid) {
        result = this.selectedAsset(this.selectedTask[0].assetid) === 'press';
      }
      return result;
    },
    isDark() {
      return this.theme.isDark;
    },
    status() {
      return this.selectedTask[0].status;
    },
    part() {
      return this.selectedTask[0].partname;
    },
    machine() {
      return this.selectedTask[0].machinename;
    },
    scheduledstart() {
      return this.getFormattedDate(this.selectedTask[0].scheduledstart);
    },
    scheduledend() {
      return this.getFormattedDate(this.selectedTask[0].scheduledend);
    },
    actualstart() {
      return this.getFormattedDate(this.selectedTask[0].actualstart);
    },
    actualend() {
      return this.getFormattedDate(this.selectedTask[0].actualend);
    },
    equipment() {
      return this.selectedTask[0].moldname || this.selectedTask[0].toolname;
    },
    standardCt() {
      return this.standardMatrix
        ? this.standardMatrix.stdcycletime
        : 0;
    },
    taskCt() {
      return this.selectedTask[0].stdcycletime;
    },
    strokes() {
      return this.selectedTask[0].strokes;
    },
    averageCt() {
      return this.selectedTask[0].averagecycletime || 0;
    },
    runtime() {
      const { runtime } = this.selectedTask[0];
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
    this.standardMatrix = partMatrixList.find((matrix) => (
      matrix.partname === this.part
      && matrix.machinename === this.machine
      && (matrix.equipmentname === this.equipment)
    ));
    if (this.status !== 'notStarted') {
      const reportData = await this.getReportData('tasksummary');
      for (let i = 0; i < this.selectedTask.length; i += 1) {
        for (let j = 0; j < reportData.length; j += 1) {
          if (this.selectedTask[i].partname === reportData[j].partname) {
            const payload = {
              ...this.selectedTask[i],
              ...reportData[j],
            };
            this.setTaskView({ index: i, payload });
          }
        }
      }
    }
    this.loading = false;
  },
  methods: {
    ...mapMutations('maintenanceTask', ['setTaskView']),
    ...mapActions('maintenanceTask', ['getReportData', 'fetchPartMatrix']),
    getTaskStatus(status) {
      return this.taskStatus(status);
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
