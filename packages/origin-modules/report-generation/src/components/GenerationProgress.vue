<template>
  <v-card class="generation-progress-card elevation-3 rounded-lg pa-6">
    <div class="text-center mb-6">
      <div class="ai-animation mb-4">
        <v-progress-circular
          indeterminate
          color="primary"
          size="80"
          width="4"
        >
          <v-icon color="primary" size="36">
            mdi-robot-outline
          </v-icon>
        </v-progress-circular>
      </div>
      <h2 class="text-h6 font-weight-medium mb-2">
        AI is generating your report
      </h2>
      <p class="text-body-2 grey--text">
        This typically takes 15-30 seconds
      </p>
    </div>

    <v-timeline dense align-top class="ml-n2">
      <v-timeline-item
        v-for="(step, i) in generationSteps"
        :key="i"
        :color="getStepColor(i)"
        :icon="getStepIcon(i)"
        small
        fill-dot
      >
        <div
          class="text-body-2"
          :class="{
            'font-weight-medium': i === generationStep,
            'grey--text': i > generationStep,
          }"
        >
          {{ step }}
          <v-progress-linear
            v-if="i === generationStep"
            indeterminate
            color="primary"
            class="mt-1"
            height="3"
            rounded
          />
        </div>
      </v-timeline-item>
    </v-timeline>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'GenerationProgress',
  computed: {
    ...mapState('reportGeneration', [
      'generationStep',
      'generationSteps',
    ]),
  },
  methods: {
    getStepColor(index) {
      if (index < this.generationStep) return 'success';
      if (index === this.generationStep) return 'primary';
      return 'grey lighten-2';
    },
    getStepIcon(index) {
      if (index < this.generationStep) return 'mdi-check';
      if (index === this.generationStep) {
        return 'mdi-dots-horizontal';
      }
      return '';
    },
  },
};
</script>

<style scoped>
.generation-progress-card {
  border-top: 4px solid var(--v-primary-base, #1976d2);
}
.ai-animation {
  display: inline-block;
  animation: pulse 2s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.85; }
}
</style>
