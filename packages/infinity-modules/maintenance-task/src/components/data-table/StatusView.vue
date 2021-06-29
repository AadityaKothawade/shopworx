<template>
  <v-data-table
    :items="items"
    :headers="headers"
    hide-default-footer
    disable-pagination
    item-key="_id"
  >
    <!-- eslint-disable-next-line -->
    <template #item.status="{ item }">
      <task-status-template :status="item.status" />
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.planname="{ item }">
      <task-id-template :plan="item" />
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.tasktrigger="{ item }">
      <task-start-template v-if="item.tasktrigger" :datetime="item.tasktrigger" />
      <task-start-template v-else :datetime="item.planstarttime" />
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.acturalstarttime="{ item }">
      <task-start-template
        v-if="item.acturalstarttime"
        :datetime="item.acturalstarttime"
      />
      <span v-else>
        -
      </span>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.acturalendtime="{ item }">
      <task-start-template
        v-if="item.acturalendtime"
        :datetime="item.acturalstarttime"
      />
      <span v-else>
        -
      </span>
    </template>
  </v-data-table>
</template>

<script>
import TaskStatusTemplate from './TaskStatusTemplate.vue';
import TaskIdTemplate from './TaskIdTemplate.vue';
import TaskStartTemplate from './TaskStartTemplate.vue';

export default {
  name: 'StatusView',
  components: {
    TaskStatusTemplate,
    TaskIdTemplate,
    TaskStartTemplate,
  },
  props: {
    items: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      headers: [
        { text: '', value: 'status' },
        {
          text: this.$t('maintenanceTask.plan'),
          value: 'planname',
          width: '30%',
        },
        { text: this.$t('maintenanceTask.machine'), value: 'machinename' },
        { text: this.$t('maintenanceTask.type'), value: 'type' },
        { text: this.$t('maintenancePlan.checklist'), value: 'solutionname' },
        { text: this.$t('maintenancePlan.lastTrigger'), value: 'tasktrigger' },
        { text: this.$t('maintenanceTask.taskStartTime'), value: 'acturalstarttime' },
        { text: this.$t('maintenanceTask.taskEndTime'), value: 'acturalendtime' },
      ],
    };
  },
};
</script>
