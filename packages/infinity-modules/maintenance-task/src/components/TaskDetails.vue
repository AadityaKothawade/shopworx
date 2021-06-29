<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12" xl="6">
        <task-info />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import TaskInfo from './details/TaskInfo.vue';

export default {
  name: 'TaskDetails',
  components: {
    TaskInfo,
  },
};
</script>
