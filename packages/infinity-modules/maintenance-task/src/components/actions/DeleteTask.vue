<template>
  <v-tooltip bottom>
    <template #activator="{ on, attrs }">
      <v-btn
        icon
        v-on="on"
        v-bind="attrs"
        :small="small"
        color="error"
        @click="deleteTask"
      >
        <v-icon v-text="'$delete'"></v-icon>
      </v-btn>
    </template>
    {{ $t('maintenanceTask.deleteTask') }}
  </v-tooltip>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'DeleteTask',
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
    ...mapActions('maintenanceTask', ['deleteTaskByTaskId']),
    async deleteTask() {
      if (await this.$root.$confirm.open(
        this.$t('maintenanceTask.confirmDeleteTitle'),
        this.$t('maintenanceTask.confirmDeleteSubtitle', { id: this.id }),
      )) {
        const deleted = await this.deleteTaskByTaskId({
          taskId: this.taskId,
          listType: this.listType,
        });
        if (this.$route.name === 'maintenanceTaskDetails' && deleted) {
          this.$router.go(-1);
        }
      }
    },
  },
};
</script>
