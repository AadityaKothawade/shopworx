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
    <template #item.id="{ item }">
      <task-id-template :id="item.id" />
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.dueOn="{ item }">
      <task-start-template :datetime="item.planstarttime" />
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.action="{ item }">
      <task-actions-template :task="item" />
    </template>
  </v-data-table>
</template>

<script>
import TaskStatusTemplate from './TaskStatusTemplate.vue';
import TaskIdTemplate from './TaskIdTemplate.vue';
import TaskStartTemplate from './TaskStartTemplate.vue';
import TaskActionsTemplate from './TaskActionsTemplate.vue';

export default {
  name: 'MachineView',
  components: {
    TaskStatusTemplate,
    TaskIdTemplate,
    TaskStartTemplate,
    TaskActionsTemplate,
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
        { text: this.$t('maintenanceTask.task'), value: 'id' },
        {
          text: this.$t('maintenanceTask.plan'),
          value: 'planname',
          width: '30%',
        },
        { text: this.$t('maintenanceTask.type'), value: 'type' },
        { text: this.$t('maintenanceTask.dueOn'), value: 'dueOn' },
        {
          text: this.$t('maintenanceTask.action'),
          value: 'action',
          sortable: false,
          width: '15%',
        },
      ],
    };
  },
};
</script>
