<template>
  <v-tooltip bottom>
    <template #activator="{ on, attrs }">
      <v-btn
        icon
        v-on="on"
        v-bind="attrs"
        :small="small"
        color="error"
        @click="updateTask"
      >
        <v-icon>mdi-close-octagon-outline</v-icon>
      </v-btn>
    </template>
    {{ $t('maintenanceTask.abortTask') }}
  </v-tooltip>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'AbortTask',
  props: {
    taskId: {
      type: String,
      required: true,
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
    async updateTask() {
      if (await this.$root.$confirm.open(
        this.$t('maintenanceTask.confirmAbortTitle'),
        this.$t('maintenanceTask.confirmAbortSubtitle', { id: this.id }),
      )) {
        await this.updateTaskByTaskId({
          taskId: this.taskId,
          payload: {
            status: 'abort',
            actualend: new Date().getTime(),
          },
          listType: this.listType,
        });
      }
    },
  },
};
</script>
