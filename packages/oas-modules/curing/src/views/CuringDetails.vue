<template>
  <div style="height:100%">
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
            Plan your work and work your plan.
          </div>
          <div class="title">
            Fetching plan details...
          </div>
        </v-col>
      </v-row>
    </v-container>
    <plan-not-found v-else-if="!loading && error" />
    <plan-details ref="planDetails" v-else />
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import PlanNotFound from '../components/PlanNotFound.vue';
import PlanDetails from '../components/PlanDetails.vue';

export default {
  name: 'CuringDetails',
  components: {
    PlanNotFound,
    PlanDetails,
  },
  data() {
    return {
      error: false,
      loading: false,
    };
  },
  computed: {
    ...mapState('curing', ['selectedPlan']),
    id() {
      return this.$route.params.id;
    },
  },
  beforeDestroy() {
    clearTimeout(this.timeoutInterval);
  },
  async created() {
    this.loading = true;
    this.error = false;
    const plan = await this.fetchPlan(this.id);
    this.error = !plan;
    this.loading = false;
    if (!this.startUp) {
      this.startUp = true;
      this.refreshPlan();
    }
  },
  methods: {
    ...mapActions('curing', ['fetchPlan']),
    init() {
      this.$refs.planDetails.init();
    },
    async refreshPlan() {
      await this.fetchPlan(this.id);
      clearTimeout(this.timeoutInterval);
      this.timeoutInterval = setTimeout(() => {
        this.refreshPlan();
      }, 30 * 1000);
    },
  },
};
</script>
