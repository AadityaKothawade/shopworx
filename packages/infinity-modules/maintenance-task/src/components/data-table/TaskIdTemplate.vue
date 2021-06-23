<template>
  <a @click="goToTask" class="text-decoration-underline">
    {{ id }}
  </a>
</template>

<script>
export default {
  name: 'TaskIdTemplate',
  props: {
    id: {
      type: String,
      required: true,
    },
  },
  methods: {
    goToTask() {
      this.$router.push({
        name: 'maintenanceTaskDetails',
        params: { id: this.id },
      });
    },
  },
};
</script>
