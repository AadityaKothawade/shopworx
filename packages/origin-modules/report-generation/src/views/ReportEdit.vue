<template>
  <div class="report-edit" style="height:100%;overflow-y:auto">
    <portal to="app-header">
      <v-btn icon small @click="goBack">
        <v-icon>mdi-arrow-left</v-icon>
      </v-btn>
      <v-icon left color="orange">mdi-pencil-outline</v-icon>
      <span class="font-weight-bold">Edit Report</span>
      <v-spacer />
      <v-chip
        v-if="isEditDirty" small color="orange" dark
        class="mr-2"
      >
        <v-icon left x-small>mdi-circle-medium</v-icon>
        Unsaved
      </v-chip>
      <v-btn
        small color="success" depressed
        :loading="isUpdating" :disabled="!isEditDirty"
        class="action-btn" @click="handleUpdate"
      >
        <v-icon left small>mdi-content-save</v-icon>Update
      </v-btn>
      <v-btn
        small outlined color="indigo" class="action-btn ml-2"
        :loading="isGenerating"
        :disabled="!localDescription || localDescription.length < 10"
        @click="handleRegenerate"
      >
        <v-icon left small>mdi-refresh</v-icon>Regenerate
      </v-btn>
    </portal>

    <v-container fluid class="pa-4 pa-md-6">
      <v-card class="mb-4 elevation-2 rounded-lg">
        <v-card-title class="pb-2">
          <v-icon left small color="blue">
            mdi-information-outline
          </v-icon>
          Report Details
        </v-card-title>
        <v-card-text>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="localName" label="Report Name"
                outlined dense
                prepend-inner-icon="mdi-tag-outline"
                @input="markDirty"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="localRenderType" label="Format"
                :items="renderTypes" outlined dense
                @change="markDirty"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="localDescription"
                label="Description" outlined dense
                rows="2" auto-grow @input="markDirty"
              />
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <v-card class="mb-4 elevation-2 rounded-lg">
        <v-card-title class="pb-0">
          <v-icon left small color="cyan">mdi-xml</v-icon>
          Mongobot XML Pipeline
        </v-card-title>
        <v-card-text class="pt-3">
          <code-editor
            v-model="localXml" language="xml"
            title="Mongobot XML"
            placeholder="Enter XML pipeline..."
            @input="markDirty"
          />
        </v-card-text>
      </v-card>

      <v-card class="mb-4 elevation-2 rounded-lg">
        <v-card-title class="pb-0">
          <v-icon left small color="green">
            mdi-code-braces
          </v-icon>
          Velocity Template
        </v-card-title>
        <v-card-text class="pt-3">
          <code-editor
            v-model="localVm" language="velocity"
            title="Apache Velocity 2.4"
            placeholder="Enter Velocity template..."
            @input="markDirty"
          />
        </v-card-text>
      </v-card>

      <v-card class="mb-4 elevation-2 rounded-lg">
        <v-card-title class="pb-2">
          <v-icon left small color="purple">
            mdi-cube-outline
          </v-icon>
          Report Objects
          <v-spacer />
          <v-btn small text color="primary" @click="addObj">
            <v-icon left small>mdi-plus</v-icon>Add
          </v-btn>
        </v-card-title>
        <v-card-text>
          <v-card
            v-for="(obj, idx) in localObjects"
            :key="idx" outlined class="mb-3 rounded-lg"
          >
            <v-card-text class="pa-3">
              <v-row dense>
                <v-col cols="12" sm="5">
                  <v-text-field
                    v-model="obj.reportObjectname"
                    label="Name" outlined dense
                    hide-details @input="markDirty"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="obj.reportObjectDesc"
                    label="Description" outlined dense
                    hide-details @input="markDirty"
                  />
                </v-col>
                <v-col cols="12" sm="1" class="d-flex align-center">
                  <v-btn
                    icon small color="error"
                    @click="removeObj(idx)"
                  >
                    <v-icon small>mdi-delete</v-icon>
                  </v-btn>
                </v-col>
                <v-col cols="12">
                  <v-combobox
                    v-model="obj.reportObjectParameters"
                    label="Parameters" outlined dense
                    multiple chips small-chips
                    deletable-chips hide-details
                    @change="markDirty"
                  />
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-card-text>
      </v-card>

      <v-card class="elevation-2 rounded-lg">
        <v-card-text class="d-flex align-center pa-4">
          <v-btn text color="grey" @click="resetEdits">
            <v-icon left small>mdi-undo</v-icon>Reset
          </v-btn>
          <v-spacer />
          <v-btn
            color="primary" outlined class="mr-3 action-btn"
            @click="goToOutput"
          >
            <v-icon left small>mdi-play</v-icon>Execute
          </v-btn>
          <v-btn
            color="success" depressed
            :loading="isUpdating" :disabled="!isEditDirty"
            class="action-btn" @click="handleUpdate"
          >
            <v-icon left small>mdi-content-save</v-icon>
            Update
          </v-btn>
        </v-card-text>
      </v-card>
    </v-container>

    <v-snackbar v-model="showOk" color="success" top>
      <v-icon left>mdi-check-circle</v-icon>Updated!
    </v-snackbar>
    <v-snackbar v-model="showRegen" color="indigo" top>
      <v-icon left>mdi-check-circle</v-icon>Report regenerated successfully!
    </v-snackbar>
    <v-snackbar v-model="showErr" color="error" top>
      <v-icon left>mdi-alert-circle</v-icon>{{ error }}
    </v-snackbar>
  </div>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import CodeEditor from '../components/CodeEditor.vue';

export default {
  name: 'ReportEdit',
  components: { CodeEditor },
  data() {
    return {
      localName: '',
      localDescription: '',
      localRenderType: 'JSON',
      localXml: '',
      localVm: '',
      localObjects: [],
      showOk: false,
      showRegen: false,
      showErr: false,
      renderTypes: [
        { text: 'JSON', value: 'JSON' },
        { text: 'HTML', value: 'HTML' },
        { text: 'PDF', value: 'PDF' },
      ],
    };
  },
  computed: {
    ...mapState('reportGeneration', [
      'generatedReport',
      'isSaved',
      'isUpdating',
      'updateSuccess',
      'isEditDirty',
      'isGenerating',
      'error',
    ]),
  },
  watch: {
    updateSuccess(v) { if (v) this.showOk = true; },
    error(v) { if (v) this.showErr = true; },
  },
  created() {
    if (!this.generatedReport) {
      this.$router.push({ name: 'reportGeneration' });
      return;
    }
    this.initEditFromGenerated();
    this.loadFromStore();
  },
  methods: {
    ...mapMutations('reportGeneration', [
      'setEditXml',
      'setEditVm',
      'setEditReportName',
      'setEditDescription',
      'setEditRenderType',
      'setEditReportObjects',
      'setIsEditDirty',
    ]),
    ...mapActions('reportGeneration', [
      'initEditFromGenerated',
      'updateReport',
      'generateReport',
    ]),
    loadFromStore() {
      const r = this.generatedReport;
      const s = this.$store.state.reportGeneration;
      this.localName = s.reportName;
      this.localDescription = s.description;
      this.localRenderType = s.reportRenderType;
      this.localXml = r.reportXml || '';
      this.localVm = r.reportVm || '';
      this.localObjects = JSON.parse(
        JSON.stringify(r.reportObjects || []),
      );
    },
    markDirty() {
      this.setIsEditDirty(true);
      this.syncToStore();
    },
    syncToStore() {
      this.setEditReportName(this.localName);
      this.setEditDescription(this.localDescription);
      this.setEditRenderType(this.localRenderType);
      this.setEditXml(this.localXml);
      this.setEditVm(this.localVm);
      this.setEditReportObjects(
        JSON.parse(JSON.stringify(this.localObjects)),
      );
    },
    handleUpdate() {
      this.syncToStore();
      this.updateReport();
    },
    async handleRegenerate() {
      // Update store with current description and settings
      this.$store.commit('reportGeneration/setDescription', this.localDescription);
      this.$store.commit('reportGeneration/setReportName', this.localName);
      this.$store.commit('reportGeneration/setReportRenderType', this.localRenderType);
      // Call generate API with updated description
      await this.generateReport();
      // Reload the editor with new generated content
      if (this.generatedReport) {
        this.loadFromStore();
        this.setIsEditDirty(false);
        this.showRegen = true;
      }
    },
    resetEdits() {
      this.initEditFromGenerated();
      this.loadFromStore();
    },
    addObj() {
      this.localObjects.push({
        reportObjectname: '',
        reportObjectDesc: '',
        reportObjectParameters: [],
      });
      this.markDirty();
    },
    removeObj(idx) {
      this.localObjects.splice(idx, 1);
      this.markDirty();
    },
    goBack() {
      this.$router.push({ name: 'reportGeneration' });
    },
    goToOutput() {
      this.$router.push({ name: 'reportOutput' });
    },
  },
};
</script>

<style scoped>
.report-edit {
  min-height: 100%;
}
.theme--light .report-edit {
  background: linear-gradient(
    135deg, #f5f7fa 0%, #e8edf5 100%
  );
}
.theme--dark .report-edit {
  background: linear-gradient(
    135deg, #1e1e1e 0%, #2d2d2d 100%
  );
}
.action-btn {
  text-transform: none;
  font-weight: 600;
  border-radius: 6px;
}
</style>
