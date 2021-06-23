<template>
  <span class="ml-4">
    <star-task
      :listType="listType"
      :starred="starred"
      :taskId="taskId"
      small
    />
    <v-tooltip bottom>
      <template #activator="{ on, attrs }">
        <v-btn
          icon
          v-on="on"
          v-bind="attrs"
          small
          class="ml-2"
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
          small
          class="mx-2"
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
      small
    />
    <delete-task
      v-else-if="notStarted"
      :listType="listType"
      :taskId="taskId"
      small
    />
  </span>
</template>

<script>
import StarTask from '../actions/StarTask.vue';
import AbortTask from '../actions/AbortTask.vue';
import DeleteTask from '../actions/DeleteTask.vue';

export default {
  name: 'DetailsToolbar',
  props: {
    listType: {
      type: String,
      default: '',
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
