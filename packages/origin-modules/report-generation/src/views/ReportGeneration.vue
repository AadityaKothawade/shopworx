<template>
  <div class="report-generation" style="height:100%;overflow-y:auto">
    <portal to="app-header">
      <img
        :src="require('../assets/aiIcon.svg')"
        alt="AI"
        class="ai-header-icon"
      />
      <span class="font-weight-bold">
        {{ $t('reportGeneration.title') }}
      </span>
      <v-spacer />
      <v-chip
        v-if="demoMode"
        small color="orange" dark class="mr-2"
      >
        <v-icon left x-small>mdi-flask</v-icon>Demo
      </v-chip>
      <v-tooltip bottom>
        <template v-slot:activator="{ on }">
          <v-btn
            icon small class="mr-2" v-on="on"
            @click="toggleDemoMode"
          >
            <v-icon
              small
              :color="demoMode ? 'orange' : 'grey'"
            >mdi-flask-outline</v-icon>
          </v-btn>
        </template>
        <span>Toggle Demo Mode</span>
      </v-tooltip>
    </portal>

    <v-container fluid class="pa-4 pa-md-6">
      <v-row
        v-if="!generatedReport && !isGenerating"
        class="mb-6"
      >
        <v-col cols="12">
          <div class="text-center mb-6">
            <v-avatar
              color="primary" size="72"
              class="mb-4 elevation-4"
            >
              <v-icon dark size="40">
                mdi-file-chart-outline
              </v-icon>
            </v-avatar>
            <h1 class="text-h4 font-weight-bold mb-2">
              {{ $t('reportGeneration.title') }}
            </h1>
            <p class="text-subtitle-1 grey--text">
              {{ $t('reportGeneration.subtitle') }}
            </p>
          </div>
        </v-col>
      </v-row>

      <v-row>
        <v-col
          cols="12"
          :md="generatedReport ? 5 : 8"
          :lg="generatedReport ? 4 : 7"
        >
          <report-form
            v-if="!isGenerating"
            @generate="generateReport"
          />
          <generation-progress v-if="isGenerating" />
        </v-col>
        <v-col
          cols="12"
          :md="generatedReport ? 7 : 4"
          :lg="generatedReport ? 8 : 5"
        >
          <report-tips
            v-if="!generatedReport && !isGenerating"
          />
          <report-results
            v-if="generatedReport && !isGenerating"
          />
        </v-col>
      </v-row>

      <v-snackbar v-model="showError" color="error" top>
        <v-icon left>mdi-alert-circle</v-icon>
        {{ error }}
      </v-snackbar>
      <v-snackbar v-model="showSuccess" color="success" top>
        <v-icon left>mdi-check-circle</v-icon>
        {{ $t('reportGeneration.saved') }}
      </v-snackbar>
    </v-container>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import ReportForm from '../components/ReportForm.vue';
import ReportTips from '../components/ReportTips.vue';
import GenerationProgress from '../components/GenerationProgress.vue';
import ReportResults from '../components/ReportResults.vue';

export default {
  name: 'ReportGeneration',
  components: {
    ReportForm,
    ReportTips,
    GenerationProgress,
    ReportResults,
  },
  data() {
    return { showError: false, showSuccess: false };
  },
  computed: {
    ...mapState('reportGeneration', [
      'isGenerating',
      'generatedReport',
      'error',
      'saveSuccess',
      'demoMode',
    ]),
  },
  watch: {
    error(v) { if (v) this.showError = true; },
    saveSuccess(v) { if (v) this.showSuccess = true; },
  },
  methods: {
    ...mapActions('reportGeneration', [
      'generateReport',
      'resetForm',
      'toggleDemoMode',
    ]),
  },
};
</script>

<style scoped>
.report-generation {
  min-height: 100%;
}
.theme--light .report-generation {
  background: linear-gradient(
    135deg, #f5f7fa 0%, #e8edf5 100%
  );
}
.theme--dark .report-generation {
  background: linear-gradient(
    135deg, #1e1e1e 0%, #2d2d2d 100%
  );
}
.ai-header-icon {
  width: 24px;
  height: 24px;
  margin-right: 8px;
  vertical-align: middle;
  animation: spin 3s linear infinite;
}
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
