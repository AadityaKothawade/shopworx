<template>
  <div style="height:100%">
    <template v-if="loading">
      <task-loading />
    </template>
    <template v-else-if="error">
      <task-error />
    </template>
    <template v-else-if="!error && !tasks">
      <task-no-records />
    </template>
    <template v-else>
      <task-list-view :items="tasks" />
    </template>
  </div>
</template>

<script>
import { mapState } from 'vuex';
import TaskLoading from '../TaskLoading.vue';
import TaskError from '../TaskError.vue';
import TaskNoRecords from '../TaskNoRecords.vue';
import TaskListView from '../data-table/TaskListView.vue';

export default {
  name: 'TaskList',
  data() {
    return {
      tasks: [
        {
          failureStatus: 'Fail',
          machineName: '3CCB02OP00101',
          typeOfWork: '01 Equipment failure ',
          executor: '708837   Sumit Kumar',
          startDate: '10/12/2021',
        },
        {
          failureStatus: 'Fail',
          machineName: '3CCB02OP00101',
          typeOfWork: '01 Equipment failure ',
          executor: '708837   Sumit Kumar',
          startDate: '10/12/2021',
        },
        {
          failureStatus: 'Not_Fail',
          machineName: '3CCB02OP00101',
          typeOfWork: '01 Equipment failure ',
          executor: '708837   Sumit Kumar',
          startDate: '10/12/2021',
        },
        {
          failureStatus: 'Fail',
          machineName: '3CCB02OP00101',
          typeOfWork: '01 Equipment failure ',
          executor: '708837   Sumit Kumar',
          startDate: '10/12/2021',
        },
        {
          failureStatus: 'Not_Fail',
          machineName: '3CCB02OP00101',
          typeOfWork: '01 Equipment failure ',
          executor: '708837   Sumit Kumar',
          startDate: '10/12/2021',
        },
        {
          failureStatus: 'Not_Fail',
          machineName: '3CCB02OP00101',
          typeOfWork: '01 Equipment failure ',
          executor: '708837   Sumit Kumar',
          startDate: '10/12/2021',
        },
      ],
    };
  },
  components: {
    TaskLoading,
    TaskError,
    TaskNoRecords,
    TaskListView,
  },
  computed: {
    ...mapState('maintenanceTask', [
      'loading',
      'error',
    ]),
    // ...mapGetters('maintenanceTask', ['tasks']),
  },
  // methods: {
  //   ...mapActions('maintenanceTask', ['fetchTaskList']),
  // },
  // created() {
  //   this.fetchTaskList();
  // },
};
</script>
