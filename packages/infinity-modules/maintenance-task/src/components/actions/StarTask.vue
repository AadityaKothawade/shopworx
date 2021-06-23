<template>
  <v-tooltip bottom>
    <template #activator="{ on, attrs }">
      <v-btn
        icon
        v-on="on"
        :small="small"
        v-bind="attrs"
        color="warning"
        @click="toggleStar"
      >
        <v-icon v-if="starred">mdi-star</v-icon>
        <v-icon v-else>mdi-star-outline</v-icon>
      </v-btn>
    </template>
    <span v-if="starred">
      {{ $t('maintenanceTask.unmarkAsStar') }}
    </span>
    <span v-else>
      {{ $t('maintenanceTask.markAsStar') }}
    </span>
  </v-tooltip>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'StarTask',
  props: {
    taskId: {
      type: String,
      required: true,
    },
    starred: {
      type: Boolean,
      default: false,
    },
    small: {
      type: Boolean,
      default: false,
    },
    listType: {
      type: String,
      default: 'all',
    },
  },
  methods: {
    ...mapActions('maintenanceTask', ['updateTaskByTaskId']),
    async toggleStar() {
      await this.updateTaskByTaskId({
        taskId: this.taskId,
        payload: { starred: !this.starred },
        listType: this.listType,
      });
    },
  },
};
</script>
