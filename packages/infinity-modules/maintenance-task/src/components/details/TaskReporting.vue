<template>
  <v-card
    outlined
    rounded="lg"
  >
    <v-card-title>
      <span class="title">
        {{ $t('maintenanceTask.taskReporting') }}
      </span>
      &nbsp;&nbsp;
      <span class="caption" v-if="totalCount">
        ({{ $t('maintenanceTask.checklistCount', { open: openItems, total: totalCount }) }})
      </span>
      <v-spacer></v-spacer>
      <v-btn
        class="mr-2"
        color="primary"
        :disabled="disableStart"
      >
        <v-icon left>mdi-play</v-icon>
        {{ $t('maintenanceTask.start') }}
      </v-btn>
      <v-btn
        color="primary"
        :disabled="disableComplete"
      >
        <v-icon left>mdi-stop</v-icon>
        {{ $t('maintenanceTask.complete') }}
      </v-btn>
    </v-card-title>
    <v-card-text>
      <v-tabs
        grow
        center-active
        show-arrows
        v-model="tab"
      >
        <v-tab
          :key="i"
          v-for="(item, i) in items"
        >
          {{ $t(`maintenanceTask.${item}`) }}
        </v-tab>
      </v-tabs>
      <v-tabs-items v-model="tab">
        <v-tab-item
          :key="i"
          v-for="(item, i) in items"
        >
          <task-checklist
            v-if="item === 'checklist'"
          />
          <task-spareparts
            v-else-if="item === 'spareparts'"
          />
        </v-tab-item>
      </v-tabs-items>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';
import TaskChecklist from './TaskChecklist.vue';
import TaskSpareparts from './TaskSpareparts.vue';

export default {
  name: 'TaskReporting',
  components: {
    TaskChecklist,
    TaskSpareparts,
  },
  data() {
    return {
      tab: 0,
      items: ['checklist', 'spareparts'],
    };
  },
  computed: {
    ...mapState('maintenanceTask', ['selectedTask', 'taskChecklist']),
    task() {
      return this.selectedTask[0];
    },
    disableStart() {
      return this.task.status !== 'assigned';
    },
    disableComplete() {
      return this.task.status !== 'in progress'
      || this.openItems !== 0;
    },
    totalCount() {
      return (this.taskChecklist && this.taskChecklist.totalCount) || 0;
    },
    openItems() {
      return (this.taskChecklist && this.taskChecklist.results
        .filter((d) => d.result !== '' || d.result !== null || d.result !== undefined)
        .length) || 0;
    },
  },
};
</script>
