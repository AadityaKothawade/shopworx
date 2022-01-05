<template>
  <v-data-table
    :items="items"
    :headers="headers"
    hide-default-footer
    disable-pagination
    item-key="_id"
  >
    <!-- eslint-disable-next-line -->
    <template #item.failureStatus="{ item }">
      <task-status-template :status="item.failureStatus" />
    </template>
    <template #[`item.actions`]="{ item }">
      <v-icon
        small
        class="mr-2"
        @click="editTask(item)"
      >
        mdi-pencil
      </v-icon>
      <v-icon
        small
        class="mr-2"
        @click="copyTask(item)"
      >
        mdi-content-copy
      </v-icon>
    </template>
  </v-data-table>
</template>

<script>
import { mapActions } from 'vuex';
import TaskStatusTemplate from './TaskStatusTemplate.vue';
// import AddTask from '../actions/AddTask.vue';

export default {
  name: 'TaskListView',
  components: {
    TaskStatusTemplate,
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
        { text: this.$t('maintenanceTask.failureStatus'), value: 'failureStatus' },
        { text: this.$t('maintenanceTask.machine'), value: 'machineName' },
        { text: this.$t('maintenanceTask.workType'), value: 'typeOfWork' },
        { text: this.$t('maintenanceTask.executor'), value: 'executor' },
        { text: this.$t('maintenanceTask.startDate'), value: 'startDate' },
        { text: this.$t('maintenanceTask.actions'), value: 'actions', sortable: false },
      ],
    };
  },
  methods: {
    ...mapActions('maintenanceTask', ['setTask']),
    setToday() {
      this.setCalendarFocus(this.today);
    },
    editTask(item) {
      console.log('item to be edit', item);
      this.setTask(item);
      this.$router.push({ name: 'addSmgMaintenanceTask', params: { type: 'Edit' } });
    },
    copyTask(item) {
      console.log('item to be copy', item);
      this.setTask(item);
      this.$router.push({ name: 'addSmgMaintenanceTask', params: { type: 'Copy' } });
    },
  },
};
</script>

<style scoped>
.v-data-table ::v-deep th{
  font-size: 18px !important
}
</style>
