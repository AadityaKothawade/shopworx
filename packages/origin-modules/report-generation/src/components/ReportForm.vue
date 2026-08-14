<template>
  <v-card class="report-form-card elevation-3 rounded-lg">
    <v-card-title class="pb-1">
      <v-icon left color="primary">
        mdi-text-box-edit-outline
      </v-icon>
      <span class="text-h6 font-weight-medium">
        {{ $t('reportGeneration.formTitle') }}
      </span>
    </v-card-title>

    <v-card-text class="pt-4">
      <v-form ref="form" v-model="formValid" lazy-validation>
        <v-text-field
          v-model="localReportName"
          :label="$t('reportGeneration.reportName')"
          :hint="$t('reportGeneration.reportNameHint')"
          persistent-hint
          outlined
          dense
          prepend-inner-icon="mdi-tag-outline"
          class="mb-3"
          @input="updateReportName"
        />

        <v-textarea
          v-model="localDescription"
          :label="$t('reportGeneration.description')"
          :hint="$t('reportGeneration.descriptionHint')"
          :placeholder="$t(
            'reportGeneration.descriptionPlaceholder'
          )"
          persistent-hint
          outlined
          rows="5"
          auto-grow
          prepend-inner-icon="mdi-text"
          :rules="descriptionRules"
          class="mb-3"
          @input="updateDescription"
        />

        <v-select
          v-model="localRenderType"
          :label="$t('reportGeneration.renderType')"
          :items="renderTypes"
          outlined
          dense
          prepend-inner-icon="mdi-file-document-outline"
          class="mb-3"
          @change="updateRenderType"
        />

        <v-combobox
          v-model="localCollections"
          :search-input.sync="collectionSearch"
          :label="$t('reportGeneration.collections')"
          :hint="$t('reportGeneration.collectionsHint')"
          persistent-hint
          outlined
          dense
          multiple
          chips
          small-chips
          deletable-chips
          append-icon=""
          prepend-inner-icon="mdi-database-outline"
          class="mb-2"
          @change="updateCollections"
          @blur="commitCollection"
          @keydown.enter="commitCollection"
        />
      </v-form>
    </v-card-text>

    <v-card-actions class="px-4 pb-4">
      <v-spacer />
      <v-btn
        color="primary"
        large
        depressed
        :disabled="!canGenerate"
        :loading="isGenerating"
        class="px-8 generate-btn"
        @click="$emit('generate')"
      >
        <v-icon left>mdi-creation</v-icon>
        {{ isGenerating
          ? $t('reportGeneration.generating')
          : $t('reportGeneration.generate') }}
      </v-btn>
      <v-btn
        v-if="generatedReport"
        icon
        color="primary"
        class="ml-2"
        title="Start Over"
        @click="$store.dispatch('reportGeneration/resetForm')"
      >
        <v-icon>mdi-refresh</v-icon>
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapState, mapGetters, mapMutations } from 'vuex';

export default {
  name: 'ReportForm',
  data() {
    return {
      formValid: false,
      localReportName: '',
      localDescription: '',
      localRenderType: 'JSON',
      localCollections: [],
      collectionSearch: '',
      renderTypes: [
        { text: 'JSON', value: 'JSON' },
        { text: 'HTML', value: 'HTML' },
        { text: 'PDF', value: 'PDF' },
      ],
      descriptionRules: [
        (v) => !!v || 'Description is required',
        (v) => (v && v.trim().length > 10)
          || 'Please provide at least 10 characters',
      ],
    };
  },
  computed: {
    ...mapState('reportGeneration', [
      'reportName',
      'description',
      'reportRenderType',
      'collections',
      'isGenerating',
      'generatedReport',
    ]),
    ...mapGetters('reportGeneration', ['canGenerate']),
  },
  watch: {
    reportName(val) { this.localReportName = val; },
    description(val) { this.localDescription = val; },
    reportRenderType(val) { this.localRenderType = val; },
    collections(val) { this.localCollections = val; },
  },
  mounted() {
    this.localReportName = this.reportName;
    this.localDescription = this.description;
    this.localRenderType = this.reportRenderType;
    this.localCollections = this.collections;
  },
  methods: {
    ...mapMutations('reportGeneration', [
      'setReportName',
      'setDescription',
      'setReportRenderType',
      'setCollections',
    ]),
    updateReportName(val) { this.setReportName(val); },
    updateDescription(val) { this.setDescription(val); },
    updateRenderType(val) { this.setReportRenderType(val); },
    updateCollections(val) { this.setCollections(val); },
    commitCollection() {
      const text = (this.collectionSearch || '').trim();
      if (text && !this.localCollections.includes(text)) {
        this.localCollections.push(text);
      }
      this.collectionSearch = '';
      this.setCollections([...this.localCollections]);
    },
  },
};
</script>

<style scoped>
.report-form-card {
  border-top: 4px solid var(--v-primary-base, #1976d2);
}

.generate-btn {
  text-transform: none;
  font-weight: 600;
  border-radius: 8px;
}
</style>
