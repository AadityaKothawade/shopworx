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
            Fetching details...
          </div>
        </v-col>
      </v-row>
    </v-container>
    <plan-not-found v-else-if="!loading && error" />
    <inflation-plan-details v-else />
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import PlanNotFound from '../components/PlanNotFound.vue';
import InflationPlanDetails from '../components/InflationPlanDetails.vue';

export default {
  name: 'Inflation',
  components: {
    PlanNotFound,
    InflationPlanDetails,
  },
  data() {
    return {
      error: false,
      loading: false,
    };
  },
  computed: {
    ...mapState('treadRolling', ['selectedPlan']),
    id() {
      return this.$route.params.id;
    },
  },
  async created() {
    this.loading = true;
    this.error = false;
    let plan = await this.fetchPlan(this.id);
    if (!plan) {
      plan = await this.fetchCuringPlan(this.id);
    }
    this.error = !plan;
    this.loading = false;
  },
  methods: {
    ...mapActions('treadRolling', ['fetchPlan', 'fetchCuringPlan']),
  },
};
</script>
