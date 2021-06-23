<template>
  <div>
    <star-task
      :listType="listType"
      :starred="starred"
      :taskId="taskId"
    />
    <v-tooltip bottom>
      <template #activator="{ on, attrs }">
        <v-btn
          icon
          v-on="on"
          v-bind="attrs"
          v-if="inProgress || notStarted"
          @click="$router.push({
            name: 'editMaintenanceTask',
            params: { id: taskId },
          })"
        >
          <v-icon>mdi-pencil-outline</v-icon>
        </v-btn>
      </template>
      {{ $t('maintenanceTask.editTask') }}
    </v-tooltip>
    <v-tooltip bottom>
      <template #activator="{ on, attrs }">
        <v-btn
          icon
          v-on="on"
          v-bind="attrs"
          @click="$router.push({
            name: 'duplicateMaintenanceTask',
            params: { id: taskId },
          })"
        >
          <v-icon>mdi-content-copy</v-icon>
        </v-btn>
      </template>
      {{ $t('maintenanceTask.duplicateTask') }}
    </v-tooltip>
    <abort-task
      v-if="inProgress"
      :listType="listType"
      :taskId="taskId"
    />
    <delete-task
      v-else-if="notStarted"
      :listType="listType"
      :taskId="taskId"
    />
  </div>
</template>

<script>
import StarTask from '../actions/StarTask.vue';
import AbortTask from '../actions/AbortTask.vue';
import DeleteTask from '../actions/DeleteTask.vue';

export default {
  name: 'TaskActionsTemplate',
  props: {
    listType: {
      type: String,
      default: 'all',
    },
    task: {
      type: Object,
      required: true,
    },
  },
  components: {
    StarTask,
    AbortTask,
    DeleteTask,
  },
  computed: {
    taskId() {
      return this.task.id;
    },
    inProgress() {
      return this.task.status === 'inProgress';
    },
    notStarted() {
      return this.task.status === 'notStarted';
    },
    starred() {
      return this.task.starred;
    },
  },
};
</script>
