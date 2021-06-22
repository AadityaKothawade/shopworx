<template>
  <a @click="goToPlan" class="text-decoration-underline">
    {{ plan.name }}
  </a>
</template>

<script>
export default {
  name: 'PlanIdTemplate',
  props: {
    plan: {
      type: Object,
      required: true,
    },
  },
  methods: {
    goToPlan() {
      this.$router.push({
        name: 'maintenancePlanDetails',
        params: { id: this.plan.planid },
      });
    },
  },
};
</script>
