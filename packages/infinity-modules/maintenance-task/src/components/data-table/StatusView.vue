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
    <template #item.actualstarttime="{ item }">
      <span v-if="item.actualstarttime">
        <task-start-template :datetime="item.actualstarttime" />
      </span>
      <span v-else>
        <task-start-template :datetime="item.planstarttime" />
      </span>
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
  name: 'StatusView',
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
        { text: this.$t('maintenanceTask.machine'), value: 'machinename' },
        {
          text: this.$t('maintenanceTask.part'),
          value: 'partname',
          width: '20%',
        },
        {
          text: this.$t('maintenanceTask.equipment'),
          value: 'equipmentname',
          width: '20%',
        },
        { text: this.$t('maintenanceTask.tasknedQty'), value: 'tasknedquantity' },
        { text: this.$t('maintenanceTask.taskStart'), value: 'actualstarttime' },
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
