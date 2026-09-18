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
      <v-tooltip bottom>
        <template v-slot:activator="{ on }">
          <v-btn icon small v-on="on" @click="gitDialog = true">
            <v-icon
              small
              :color="hasGitToken ? 'success' : 'error'"
            >mdi-github</v-icon>
          </v-btn>
        </template>
        <span>{{ hasGitToken ? 'GitHub connected' : 'Set GitHub token to push reports' }}</span>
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
      <v-snackbar v-model="showGitWarning" color="warning" top>
        <v-icon left>mdi-github</v-icon>
        {{ gitWarningMsg }}
      </v-snackbar>

      <!-- GitHub Token Dialog -->
      <v-dialog v-model="gitDialog" max-width="500">
        <v-card>
          <v-card-title>
            <v-icon left>mdi-github</v-icon>
            GitHub Token Setup
          </v-card-title>
          <v-card-text>
            <p class="text-body-2 mb-3">
              Reports are pushed to
              <strong>github.com/swxreleases/reports</strong>
              (branch <code>5.x</code>, path <code>4.x/</code>).
            </p>
            <p class="text-body-2 mb-3">
              Create a token at
              <a
                href="https://github.com/settings/tokens/new"
                target="_blank"
              >GitHub → Settings → Tokens</a>
              with <strong>repo</strong> scope.
            </p>
            <v-text-field
              v-model="gitTokenInput"
              label="Personal Access Token"
              placeholder="ghp_xxxxxxxxxxxx"
              :type="showTokenText ? 'text' : 'password'"
              outlined dense
              :append-icon="showTokenText ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append="showTokenText = !showTokenText"
            />
            <v-chip
              v-if="hasGitToken"
              small color="success" dark class="mt-1"
            >
              <v-icon left x-small>mdi-check</v-icon>
              Token configured
            </v-chip>
          </v-card-text>
          <v-card-actions>
            <v-btn text color="error" @click="clearToken">
              Clear Token
            </v-btn>
            <v-spacer />
            <v-btn text @click="gitDialog = false">
              Cancel
            </v-btn>
            <v-btn color="primary" depressed @click="saveToken">
              Save Token
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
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
    return {
      showError: false,
      showSuccess: false,
      showGitWarning: false,
      gitWarningMsg: '',
      gitDialog: false,
      gitTokenInput: '',
      showTokenText: false,
    };
  },
  computed: {
    ...mapState('reportGeneration', [
      'isGenerating',
      'generatedReport',
      'error',
      'saveSuccess',
      'demoMode',
    ]),
    hasGitToken() {
      return !!localStorage.getItem('github_pat');
    },
  },
  watch: {
    error(v) { if (v) this.showError = true; },
    saveSuccess(v) {
      if (v) {
        this.showSuccess = true;
        if (!this.hasGitToken) {
          this.gitWarningMsg = 'Report saved but NOT pushed to GitHub. Click the GitHub icon to set your token.';
          this.showGitWarning = true;
        }
      }
    },
  },
  methods: {
    ...mapActions('reportGeneration', [
      'generateReport',
      'resetForm',
      'toggleDemoMode',
    ]),
    saveToken() {
      if (this.gitTokenInput && this.gitTokenInput.trim()) {
        localStorage.setItem('github_pat', this.gitTokenInput.trim());
      }
      this.gitDialog = false;
    },
    clearToken() {
      localStorage.removeItem('github_pat');
      this.gitTokenInput = '';
      this.gitDialog = false;
    },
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
