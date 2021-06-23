<template>
  <div style="height:100%">
    <portal to="app-header">
      <v-btn class="mb-1" icon @click="goBack">
        <v-icon>mdi-arrow-left</v-icon>
      </v-btn>
      <span>{{ $t('maintenanceTask.duplicate', { id }) }}</span>
    </portal>
    <v-container fill-height v-if="loading">
      <v-row
        align="center"
        justify="center"
        :no-gutters="$vuetify.breakpoint.smAndDown"
      >
        <v-col cols="12" align="center">
          <v-progress-circular
            indeterminate
            color="primary"
            size="72"
          ></v-progress-circular>
        </v-col>
        <v-col cols="12" align="center">
          <div class="headline">
            {{ $t('maintenanceTask.loadingTitle') }}
          </div>
          <div class="title">
            {{ $t('maintenanceTask.fetchingTask') }}
          </div>
        </v-col>
      </v-row>
    </v-container>
    <task-not-found v-else-if="!loading && error" />
    <duplicate-task v-else />
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import TaskNotFound from '../components/TaskNotFound.vue';
import DuplicateTask from '../components/actions/DuplicateTask.vue';

export default {
  name: 'DuplicateMaintenanceTask',
  components: {
    TaskNotFound,
    DuplicateTask,
  },
  data() {
    return {
      error: false,
      loading: false,
    };
  },
  computed: {
    ...mapState('maintenanceTask', ['machines', 'parts', 'partMatrixElement']),
    id() {
      return this.$route.params.id;
    },
  },
  async created() {
    const machinesNotAvailable = this.machines.length === 0;
    const partsNotAvailable = this.parts.length === 0;
    this.loading = true;
    const task = await this.fetchTask(this.id);
    if (task) {
      if (machinesNotAvailable || partsNotAvailable) {
        this.error = false;
        if (!this.partMatrixElement) {
          await this.getPartMatrixElement();
        }
        await Promise.all([
          this.fetchMachines(),
          this.fetchParts(),
        ]);
      }
    } else {
      this.error = true;
    }
    this.loading = false;
  },
  methods: {
    ...mapActions('maintenanceTask', [
      'fetchTask',
      'getPartMatrixElement',
      'fetchMachines',
      'fetchParts',
    ]),
    goBack() {
      this.$router.go(-1);
    },
  },
};
</script>
