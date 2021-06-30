<template>
  <v-card flat>
    <v-progress-linear
      :indeterminate="true"
      v-if="loading"
    ></v-progress-linear>
    <v-card-text v-else-if="totalCount && !loading">
      <v-tabs
        v-model="tab"
      >
        <v-tab
          :key="i"
          class="text-none"
          v-for="(groupData, groupKey, i) in taskDetails"
        >
          {{ groupKey }}
        </v-tab>
      </v-tabs>
      <v-tabs-items v-model="tab">
        <v-tab-item
          :key="i"
          v-for="(groupData, groupKey, i) in taskDetails"
        >
          {{groupData.values}}
        </v-tab-item>
      </v-tabs-items>
    </v-card-text>
    <v-card-text v-else>
      {{ $t('maintenanceTask.noChecklist') }}
    </v-card-text>
  </v-card>
</template>

<script>
import {
  mapState,
  mapActions,
} from 'vuex';

export default {
  name: 'TaskChecklist',
  data() {
    return {
      loading: false,
      tab: 0,
      headers: [
        { text: this.$t('maintenanceTask.status'), value: 'status' },
        { text: this.$t('maintenanceTask.lastTrigger'), value: 'tasktrigger' },
        { text: this.$t('maintenanceTask.operators'), value: 'operators' },
        { text: this.$t('maintenanceTask.taskStartTime'), value: 'acturalstarttime' },
        { text: this.$t('maintenanceTask.taskEndTime'), value: 'acturalendtime' },
        { text: '', value: 'action', sortable: false },
      ],
      taskDetails: [],
    };
  },
  async created() {
    this.loading = true;
    const list = await this.fetchTaskChecklist(this.task.id);
    if (list) {
      this.taskDetails = this.taskChecklist.results
        .reduce((result, currentValue) => {
          const key = currentValue.group;
          if (!result[key]) {
            result[key] = {};
            result[key].values = [];
          }
          result[key].values = [
            ...result[key].values,
            currentValue,
          ];
          return result;
        }, {});
    }
    this.loading = false;
  },
  computed: {
    ...mapState('maintenanceTask', ['selectedTask', 'taskChecklist']),
    task() {
      return this.selectedTask[0];
    },
    totalCount() {
      return (this.taskChecklist && this.taskChecklist.totalCount) || 0;
    },
  },
  methods: {
    ...mapActions('maintenanceTask', ['fetchTaskChecklist']),
  },
};
</script>
