<template>
  <div class="report-results">
    <v-alert
      :type="validationStatus === 'VALID'
        ? 'success' : 'warning'"
      dense
      outlined
      class="mb-4 rounded-lg"
    >
      <div class="d-flex align-center">
        <v-icon
          :color="validationStatus === 'VALID'
            ? 'success' : 'warning'"
          left
        >
          {{ validationStatus === 'VALID'
            ? 'mdi-check-decagram'
            : 'mdi-alert-outline' }}
        </v-icon>
        <strong>
          {{ validationStatus === 'VALID'
            ? 'Validated Successfully'
            : 'Validation Failed' }}
        </strong>
      </div>
    </v-alert>

    <!-- Action Buttons -->
    <v-card class="mb-4 elevation-1 rounded-lg">
      <v-card-text class="pa-3">
        <div class="d-flex align-center flex-wrap">
          <!-- Step 1: Preview -->
          <v-btn
            color="indigo"
            depressed
            dark
            :loading="isPreviewing"
            :disabled="!canPreview"
            class="action-btn mr-3 mb-1"
            @click="handlePreview"
          >
            <v-icon left small>mdi-eye</v-icon>
            Preview
          </v-btn>
          <!-- Step 2: Edit -->
          <v-btn
            outlined
            color="orange darken-1"
            class="action-btn mr-3 mb-1"
            :disabled="!generatedReport"
            @click="goToEdit"
          >
            <v-icon left small>mdi-pencil</v-icon>
            Edit
          </v-btn>
          <!-- Step 3: Save (only enabled after approval) -->
          <v-btn
            v-if="!isSaved"
            color="success"
            depressed
            :loading="isSaving"
            :disabled="!reportApproved"
            class="action-btn mr-3 mb-1"
            @click="handleSave"
          >
            <v-icon left small>mdi-content-save</v-icon>
            Save Report
          </v-btn>
          <v-chip
            v-if="isSaved"
            color="success"
            dark
            small
            class="mr-3 mb-1"
          >
            <v-icon left x-small>mdi-check</v-icon>
            Saved
          </v-chip>
          <!-- Execute (after save) -->
          <v-btn
            outlined
            color="primary"
            :disabled="!canExecute"
            class="action-btn mb-1"
            @click="goToOutput"
          >
            <v-icon left small>mdi-play</v-icon>
            Execute
          </v-btn>
          <v-spacer />
          <div class="text-caption grey--text mb-1">
            Preview → Approve → Save
          </div>
        </div>
      </v-card-text>
    </v-card>

    <!-- Preview Params Input -->
    <v-card
      v-if="showPreviewParams"
      class="mb-4 elevation-1 rounded-lg"
    >
      <v-card-title class="subtitle-2 pb-2">
        <v-icon left small color="indigo">mdi-form-textbox</v-icon>
        Preview Parameters
      </v-card-title>
      <v-card-text>
        <v-row dense>
          <v-col
            v-for="param in designParamsList"
            :key="param"
            cols="12" sm="6" md="4"
          >
            <v-text-field
              :label="param"
              :value="previewParams[param] || ''"
              dense outlined hide-details
              class="mb-2"
              @input="setPreviewParam(param, $event)"
            />
          </v-col>
        </v-row>
        <v-btn
          small depressed color="indigo" dark
          class="mt-2 text-none"
          :loading="isPreviewing"
          @click="runPreview"
        >
          <v-icon left small>mdi-play-circle</v-icon>
          Run Preview
        </v-btn>
      </v-card-text>
    </v-card>

    <!-- Preview Results -->
    <v-alert
      v-if="previewError"
      type="error" dense outlined
      class="mb-4 rounded-lg"
      dismissible
    >
      {{ previewError }}
    </v-alert>
    <v-card
      v-if="previewReport"
      class="mb-4 elevation-1 rounded-lg"
    >
      <v-card-title class="subtitle-2 pb-1">
        <v-icon
          left small
          :color="previewReport.valid ? 'success' : 'error'"
        >
          {{ previewReport.valid
            ? 'mdi-check-circle' : 'mdi-close-circle' }}
        </v-icon>
        Preview Result
        <v-spacer />
        <v-chip
          x-small
          :color="previewReport.valid ? 'success' : 'error'"
          dark class="ml-2"
        >
          {{ previewReport.valid ? 'PASS' : 'FAIL' }}
        </v-chip>
      </v-card-title>
      <v-card-text>
        <div class="d-flex flex-wrap mb-2">
          <v-chip small outlined class="mr-2 mb-1">
            Rows: {{ previewReport.rowCount || 0 }}
          </v-chip>
          <v-chip
            v-if="previewReport.allValuesZero"
            small color="orange lighten-4"
            text-color="orange darken-3"
            class="mr-2 mb-1"
          >
            <v-icon left x-small>mdi-alert</v-icon>
            All values zero
          </v-chip>
          <v-chip
            v-if="previewReport.stage"
            small color="red lighten-4"
            text-color="red darken-3"
            class="mb-1"
          >
            Failed at: {{ previewReport.stage }}
          </v-chip>
        </div>
        <div v-if="previewReport.sample && previewReport.sample.length">
          <div class="text-caption font-weight-bold mb-1">
            Sample Data:
          </div>
          <pre class="code-block pa-3" style="max-height:200px"><code>{{
            formatSample(previewReport.sample)
          }}</code></pre>
        </div>
      </v-card-text>

      <!-- Approval Section: Report OK / Not OK -->
      <v-divider />
      <v-card-text class="pa-4">
        <div class="text-subtitle-2 font-weight-bold mb-2">
          Is this report correct?
        </div>
        <v-textarea
          v-model="approvalNotes"
          label="Notes / Description (optional)"
          placeholder="Add any notes about this report..."
          outlined dense
          rows="2"
          hide-details
          class="mb-3"
        />
        <div class="d-flex align-center">
          <v-btn
            color="success"
            depressed
            class="action-btn mr-3"
            :outlined="approvalStatus === 'rejected'"
            :dark="approvalStatus !== 'rejected'"
            @click="approveReport"
          >
            <v-icon left small>mdi-thumb-up</v-icon>
            Report OK
          </v-btn>
          <v-btn
            color="error"
            depressed
            class="action-btn"
            :outlined="approvalStatus === 'approved'"
            :dark="approvalStatus !== 'approved'"
            @click="rejectReport"
          >
            <v-icon left small>mdi-thumb-down</v-icon>
            Report Not OK
          </v-btn>
          <v-spacer />
          <v-chip
            v-if="approvalStatus === 'approved'"
            color="success" dark small
          >
            <v-icon left x-small>mdi-check</v-icon>
            Approved — Save enabled
          </v-chip>
          <v-chip
            v-if="approvalStatus === 'rejected'"
            color="error" dark small
          >
            <v-icon left x-small>mdi-close</v-icon>
            Rejected — Edit or regenerate
          </v-chip>
        </div>
      </v-card-text>
    </v-card>

    <!-- Tabs -->
    <v-card class="elevation-2 rounded-lg overflow-hidden">
      <v-tabs
        v-model="activeTab"
        :background-color="$vuetify.theme.dark ? '' : 'grey lighten-4'"
        color="primary"
        grow
      >
        <v-tab>
          <v-icon left small>mdi-xml</v-icon>XML
        </v-tab>
        <v-tab>
          <v-icon left small>mdi-code-braces</v-icon>
          Velocity
        </v-tab>
        <v-tab>
          <v-icon left small>mdi-cube-outline</v-icon>
          Objects
        </v-tab>
        <v-tab>
          <v-icon left small>mdi-variable</v-icon>
          Params
        </v-tab>
      </v-tabs>
      <v-tabs-items v-model="activeTab">
        <v-tab-item>
          <v-card-text class="pa-0">
            <pre class="code-block pa-4"><code>{{
              formatXml(generatedReport.reportXml)
            }}</code></pre>
          </v-card-text>
        </v-tab-item>
        <v-tab-item>
          <v-card-text class="pa-0">
            <pre class="code-block vm pa-4"><code>{{
              generatedReport.reportVm
            }}</code></pre>
          </v-card-text>
        </v-tab-item>
        <v-tab-item>
          <v-card-text class="pa-4">
            <v-card
              v-for="(obj, i) in
                generatedReport.reportObjects"
              :key="i"
              outlined
              class="mb-2 pa-3 rounded-lg"
            >
              <strong>{{ obj.reportObjectname }}</strong>
              <div class="text-caption grey--text">
                {{ obj.reportObjectDesc }}
              </div>
              <v-chip
                v-for="p in obj.reportObjectParameters"
                :key="p"
                x-small
                outlined
                color="primary"
                class="mr-1 mt-2"
              >${{ p }}$</v-chip>
            </v-card>
          </v-card-text>
        </v-tab-item>
        <v-tab-item>
          <v-card-text class="pa-4">
            <div class="mb-3">
              <strong>Design Params:</strong>
              <v-chip
                v-for="p in designParamsList"
                :key="p"
                x-small
                color="indigo lighten-5"
                text-color="indigo"
                class="ml-2"
              >${{ p }}$</v-chip>
              <span
                v-if="!designParamsList.length"
                class="grey--text ml-2"
              >None</span>
            </div>
            <div>
              <strong>Velocity Params:</strong>
              <v-chip
                v-for="p in velocityParamsList"
                :key="p"
                x-small
                color="teal lighten-5"
                text-color="teal"
                class="ml-2"
              >${{ p }}</v-chip>
              <span
                v-if="!velocityParamsList.length"
                class="grey--text ml-2"
              >None</span>
            </div>
          </v-card-text>
        </v-tab-item>
      </v-tabs-items>
    </v-card>
  </div>
</template>

<script>
import {
  mapState,
  mapGetters,
  mapActions,
  mapMutations,
} from 'vuex';

export default {
  name: 'ReportResults',
  data() {
    return {
      activeTab: 0,
      showPreviewParams: false,
      previewParams: {},
      approvalStatus: null, // null, 'approved', 'rejected'
      approvalNotes: '',
    };
  },
  computed: {
    ...mapState('reportGeneration', [
      'generatedReport',
      'validationStatus',
      'isSaving',
      'isSaved',
      'isPreviewing',
      'previewReport',
      'previewError',
    ]),
    ...mapGetters('reportGeneration', [
      'canSave',
      'canPreview',
      'canEdit',
      'canExecute',
      'reportObjectCount',
      'designParamsList',
      'velocityParamsList',
    ]),
    reportApproved() {
      return this.approvalStatus === 'approved'
        && this.generatedReport
        && this.validationStatus === 'VALID'
        && !this.isSaving
        && !this.isSaved;
    },
  },
  methods: {
    ...mapActions('reportGeneration', [
      'saveReport',
    ]),
    ...mapMutations('reportGeneration', [
      'setExecuteParams',
      'setPreviewReport',
      'setPreviewError',
      'setDescription',
    ]),
    handleSave() {
      // Update description with approval notes if provided
      if (this.approvalNotes) {
        this.setDescription(this.approvalNotes);
      }
      this.saveReport();
    },
    handlePreview() {
      if (this.designParamsList && this.designParamsList.length) {
        // Pre-fill default values
        const now = new Date();
        const yesterday = new Date(now.getTime() - 86400000);
        const formatDate = (d) => {
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          return `${y}${m}${dd}`;
        };
        const activeSite = this.$store.state.user.activeSite || '';
        this.designParamsList.forEach((p) => {
          if (this.previewParams[p]) return; // don't overwrite existing
          const key = p.toLowerCase();
          if (key === 'siteid' || key === 'site_id') {
            this.$set(this.previewParams, p, String(activeSite));
          } else if (key === 'start' || key === 'startdate' || key === 'start_date') {
            this.$set(this.previewParams, p, formatDate(yesterday));
          } else if (key === 'end' || key === 'enddate' || key === 'end_date') {
            this.$set(this.previewParams, p, formatDate(now));
          }
        });
        this.showPreviewParams = true;
      } else {
        this.runPreview();
      }
    },
    setPreviewParam(param, value) {
      this.$set(this.previewParams, param, value);
    },
    runPreview() {
      this.setExecuteParams(this.previewParams);
      this.$store.dispatch('reportGeneration/previewReport');
    },
    approveReport() {
      this.approvalStatus = 'approved';
    },
    rejectReport() {
      this.approvalStatus = 'rejected';
    },
    goToEdit() {
      this.$router.push({ name: 'reportEdit' });
    },
    goToOutput() {
      this.$router.push({ name: 'reportOutput' });
    },
    formatXml(xml) {
      if (!xml) return '';
      let formatted = '';
      let indent = 0;
      const lines = xml
        .replace(/>\s*</g, '>\n<').split('\n');
      lines.forEach((line) => {
        const t = line.trim();
        if (t.startsWith('</')) indent -= 1;
        const sp = '  '.repeat(Math.max(0, indent));
        formatted += `${sp}${t}\n`;
        if (
          t.startsWith('<')
          && !t.startsWith('</')
          && !t.endsWith('/>')
          && !t.includes('</')
        ) { indent += 1; }
      });
      return formatted.trim();
    },
    formatSample(sample) {
      try {
        return sample
          .map((s) => JSON.stringify(JSON.parse(s), null, 2))
          .join('\n---\n');
      } catch (e) {
        return sample.join('\n');
      }
    },
  },
};
</script>

<style scoped>
.code-block {
  background: #1e1e2e;
  color: #89dceb;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.6;
  overflow-x: auto;
  max-height: 400px;
  margin: 0;
}
.vm { color: #a6e3a1; }
.action-btn {
  text-transform: none;
  font-weight: 600;
  border-radius: 6px;
}
</style>
