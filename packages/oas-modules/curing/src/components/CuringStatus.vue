<template>
  <v-card
    flat
    dark
    class="mt-2"
    :class="theme.isDark ? 'secondary' : 'primary'"
  >
    <v-card-title> Curing Status </v-card-title>
    <v-card-text>
      <div class="mb-2">
        Curing time
        <v-chip small label class="float-right transparent" style="font-size:18px">
          {{ plan.curingtime }}
        </v-chip>
      </div>
      <div class="mb-2">
        Remaining Curing time
        <v-chip
          small label
          class="float-right"
          :color="getDurationColor(plan.curingremainingtime)"
          style="font-size:18px"
        >
          {{ plan.curingremainingtime }}
        </v-chip>
      </div>
      <div class="mb-2">
        Handling time
        <v-chip small label class="float-right transparent" style="font-size:18px">
          {{ plan.handlingtime }}
        </v-chip>
      </div>
      <div class="mb-2">
        Remaining Handling time
        <v-chip
          small label
          class="float-right"
          :color="getDurationColor(plan.handlingremainingtime)"
          style="font-size:18px"
        >
          {{ plan.handlingremainingtime }}
        </v-chip>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'CuringStatus',
  props: ['plan', 'theme'],
  methods: {
    getDurationColor(duration) {
      let color = '';
      if (duration > 20) {
        color = 'success';
      } else if (duration <= 20 && duration > 0) {
        color = 'warning';
      } else {
        color = 'error';
      }
      return color;
    },
  },
};
</script>
