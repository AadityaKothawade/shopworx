<template>
  <div>
    <v-card flat class="transparent">
      <v-card-text>
        <div>
          <div>
            SUPERVISOR
          </div>
          <v-autocomplete
          dense
          filled
          v-model="operator"
          :items="operators" hide-details></v-autocomplete>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'Supervisor',
  async mounted() {
    await this.getOperators();
    if (this.queries && this.queries.operator) {
      this.setoperatorFromQuery(this.queries.operator);
    } else if (!this.selectedOperator) {
      this.setOperator(this.operators[0]);
    }
  },
  computed: {
    ...mapState('assemblyHourlyDashboard', ['operators', 'selectedOperator']),
    queries() {
      return this.$route.query;
    },
    operator: {
      get() {
        return this.selectedOperator;
      },
      set(operator) {
        this.setOperator(operator);
      },
    },
  },
  methods: {
    ...mapMutations('assemblyHourlyDashboard', ['setSelectedOperator']),
    ...mapActions('assemblyHourlyDashboard', ['getOperators']),
    setoperatorFromQuery(value) {
      if (value) {
        this.setSelectedOperator(value);
      } else {
        this.setOperator(this.operators[0]);
      }
    },
    setOperator(operator) {
      const query = {
        ...this.queries,
        operator,
      };
      this.selectedOperator = operator;
      this.setSelectedOperator(operator);
      this.$router.replace({ query });
    },
  },
};
</script>
