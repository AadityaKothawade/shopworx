import { set } from '@shopworx/services/util/store.helper';
import GenerateReportService from '@shopworx/services/api/generatereport.service';
import GitHubService from '@shopworx/services/api/github.service';
import {
  mockGenerateReport,
  mockSaveReport,
  mockUpdateReport,
  mockExecuteReport,
} from './sample-data';

export default ({
  namespaced: true,
  state: {
    reportName: '',
    description: '',
    reportRenderType: 'JSON',
    collections: [],
    isGenerating: false,
    generationStep: 0,
    generationSteps: [
      'Analyzing description...',
      'Inspecting collections...',
      'Generating XML pipeline...',
      'Building Velocity template...',
      'Validating output...',
    ],
    generatedReport: null,
    validationStatus: null,
    validationMessage: null,
    isSaving: false,
    saveSuccess: false,
    isSaved: false,
    reportCategories: [],

    // Preview (pre-save execution test)
    previewReport: null,
    isPreviewing: false,
    previewError: null,

    editXml: '',
    editVm: '',
    editReportName: '',
    editDescription: '',
    editRenderType: 'JSON',
    editReportObjects: [],
    isEditDirty: false,
    isUpdating: false,
    updateSuccess: false,
    executeParams: {},
    executeResult: null,
    isExecuting: false,
    executeError: null,
    error: null,
    demoMode: false,
  },

  mutations: {
    setReportName: set('reportName'),
    setDescription: set('description'),
    setReportRenderType: set('reportRenderType'),
    setCollections: set('collections'),
    setIsGenerating: set('isGenerating'),
    setGenerationStep: set('generationStep'),
    setGeneratedReport: set('generatedReport'),
    setValidationStatus: set('validationStatus'),
    setValidationMessage: set('validationMessage'),
    setIsSaving: set('isSaving'),
    setSaveSuccess: set('saveSuccess'),
    setIsSaved: set('isSaved'),
    setPreviewReport: set('previewReport'),
    setIsPreviewing: set('isPreviewing'),
    setPreviewError: set('previewError'),
    setReportCategories: set('reportCategories'),

    setEditXml: set('editXml'),
    setEditVm: set('editVm'),
    setEditReportName: set('editReportName'),
    setEditDescription: set('editDescription'),
    setEditRenderType: set('editRenderType'),
    setEditReportObjects: set('editReportObjects'),
    setIsEditDirty: set('isEditDirty'),
    setIsUpdating: set('isUpdating'),
    setUpdateSuccess: set('updateSuccess'),
    setExecuteParams: set('executeParams'),
    setExecuteResult: set('executeResult'),
    setIsExecuting: set('isExecuting'),
    setExecuteError: set('executeError'),
    setError: set('error'),
    setDemoMode: set('demoMode'),
  },

  actions: {
    resetForm({ commit }) {
      commit('setReportName', '');
      commit('setDescription', '');
      commit('setReportRenderType', 'JSON');
      commit('setCollections', []);
      commit('setGeneratedReport', null);
      commit('setValidationStatus', null);
      commit('setValidationMessage', null);
      commit('setError', null);
      commit('setSaveSuccess', false);
      commit('setIsSaved', false);
      commit('setExecuteResult', null);
      commit('setExecuteError', null);
      commit('setExecuteParams', {});
      commit('setUpdateSuccess', false);
      commit('setPreviewReport', null);
      commit('setPreviewError', null);
      commit('setIsPreviewing', false);
    },

    toggleDemoMode({ commit, state }) {
      commit('setDemoMode', !state.demoMode);
    },

    // Fetch report categories from server
    async fetchReportCategories({ commit }) {
      try {
        const res = await GenerateReportService.getReportCategories();
        if (res.data && res.data.results) {
          commit('setReportCategories', res.data.results);
        }
      } catch (e) {
        commit('setReportCategories', []);
      }
    },

    // API 1: POST /server/generatereport
    async generateReport({ commit, state }) {
      commit('setError', null);
      commit('setGeneratedReport', null);
      commit('setIsGenerating', true);
      commit('setGenerationStep', 0);
      commit('setSaveSuccess', false);
      commit('setIsSaved', false);

      const stepInterval = setInterval(() => {
        const cur = state.generationStep;
        if (cur < state.generationSteps.length - 1) {
          commit('setGenerationStep', cur + 1);
        }
      }, 1500);

      try {
        let result;
        if (state.demoMode) {
          const res = await mockGenerateReport();
          result = res.results;
        } else {
          const body = {
            reportName:
              state.reportName || 'generated_report',
            description: state.description,
            reportRenderType: state.reportRenderType,
            collections: state.collections,
          };
          const res = await GenerateReportService.generateReport(body);
          if (res.data && res.data.errors) {
            throw new Error(
              res.data.errors.errorMessage
              || 'Generation failed',
            );
          }
          result = res.data.results;
        }

        clearInterval(stepInterval);
        commit(
          'setGenerationStep',
          state.generationSteps.length - 1,
        );
        commit('setGeneratedReport', result);
        commit(
          'setValidationStatus',
          result.validationStatus,
        );
        commit(
          'setValidationMessage',
          result.validationMessage,
        );
      } catch (e) {
        clearInterval(stepInterval);
        commit('setError', e.message || 'Generation failed');
      } finally {
        commit('setIsGenerating', false);
      }
    },

    // API: POST /server/previewreport (unpersisted execution)
    async previewReport({ commit, state }) {
      commit('setIsPreviewing', true);
      commit('setPreviewError', null);
      commit('setPreviewReport', null);

      try {
        const report = state.generatedReport;
        if (!report) throw new Error('No generated report to preview');

        const body = {
          reportXml: report.reportXml,
          reportVm: report.reportVm,
          reportRenderType: state.reportRenderType || 'JSON',
          reportObjects: report.reportObjects,
          params: state.executeParams || {},
        };

        const res = await GenerateReportService.previewReport(body);
        if (res.data && res.data.errors) {
          throw new Error(
            res.data.errors.errorMessage || 'Preview failed',
          );
        }
        commit('setPreviewReport', res.data.results);
      } catch (e) {
        commit('setPreviewError', e.message || 'Preview failed');
      } finally {
        commit('setIsPreviewing', false);
      }
    },

    // API 2: POST /server/addreport
    async saveReport({ commit, state, getters }) {
      commit('setIsSaving', true);
      commit('setError', null);

      try {
        // Fetch categories if not loaded yet
        if (!state.reportCategories.length) {
          await this.dispatch('reportGeneration/fetchReportCategories');
        }

        if (state.demoMode) {
          await mockSaveReport();
        } else {
          const report = state.generatedReport;
          const body = {
            category: 'standard',
            aggregationType: 'DAILY',
            reportRenderType: state.reportRenderType,
            reportType: 'multiple element based',
            reportsCategoryId: getters.matchedCategoryId,
            reportName:
              state.reportName || 'generated_report',
            reportDescription: state.description,
            reportaccess: [
              {
                roleName: 'admin',
                accessType: 'READ_WRITE_DELETE',
              },
            ],
            reportObjects: report.reportObjects,
            reportXml: report.reportXml,
            reportVm: report.reportVm,
          };
          const res = await GenerateReportService.addReport(body);
          if (res.data && res.data.errors) {
            throw new Error(
              res.data.errors.errorMessage
              || 'Save failed',
            );
          }
        }

        commit('setSaveSuccess', true);
        commit('setIsSaved', true);

        // Push .vm and .xml to GitHub: swxreleases/reports (branch 5.x, path 4.x/)
        if (GitHubService.hasToken()) {
          try {
            const report = state.generatedReport;
            await GitHubService.pushReport({
              reportName: state.reportName || 'generated_report',
              reportXml: report.reportXml,
              reportVm: report.reportVm,
            });
          } catch (gitErr) {
            // Show Git push error but don't fail the save
            console.error('GitHub push failed:', gitErr.message || gitErr);
            commit('setError', `Report saved, but GitHub push failed: ${gitErr.message}`);
          }
        }
      } catch (e) {
        const msg = e.message || 'Save failed';
        if (msg.toLowerCase().includes('already exists')) {
          commit('setIsSaved', true);
          commit('setError',
            'Report already exists. Edit mode enabled.');
        } else {
          commit('setError', msg);
        }
      } finally {
        commit('setIsSaving', false);
      }
    },

    // API 3: PUT /server/modifyreport
    async updateReport({ commit, state, getters }) {
      commit('setIsUpdating', true);
      commit('setError', null);

      try {
        // Fetch categories if not loaded yet
        if (!state.reportCategories.length) {
          await this.dispatch('reportGeneration/fetchReportCategories');
        }

        if (state.demoMode) {
          await mockUpdateReport();
        } else {
          const body = {
            reportName:
              state.editReportName
              || 'generated_report',
            reportDescription: state.editDescription,
            reportType: 'multiple element based',
            aggregationType: 'DAILY',
            reportsCategoryId: getters.matchedCategoryId,
            reportRenderType: state.editRenderType,
            reportVm: state.editVm,
            reportXml: state.editXml,
            reportaccess: [
              {
                roleName: 'admin',
                accessType: 'READ_WRITE_DELETE',
              },
            ],
            reportObjects: state.editReportObjects,
          };
          const res = await GenerateReportService.modifyReport(body);
          if (res.data && res.data.errors) {
            throw new Error(
              res.data.errors.errorMessage
              || 'Update failed',
            );
          }
        }

        commit('setUpdateSuccess', true);
        commit('setIsEditDirty', false);
        const updated = {
          ...state.generatedReport,
          reportXml: state.editXml,
          reportVm: state.editVm,
          reportObjects: state.editReportObjects,
        };
        commit('setGeneratedReport', updated);
        commit('setReportName', state.editReportName);
        commit('setDescription', state.editDescription);
        commit('setReportRenderType', state.editRenderType);
      } catch (e) {
        commit('setError', e.message || 'Update failed');
      } finally {
        commit('setIsUpdating', false);
      }
    },

    // API 4: POST /server/executereport/{name}
    async executeReport({ commit, state }) {
      commit('setIsExecuting', true);
      commit('setExecuteError', null);
      commit('setExecuteResult', null);

      try {
        let result;
        if (state.demoMode) {
          result = await mockExecuteReport();
        } else {
          const name = state.reportName
            || 'generated_report';
          const res = await GenerateReportService.executeReport(name, state.executeParams);
          if (res.data && res.data.errors) {
            throw new Error(
              res.data.errors.errorMessage
              || 'Execution failed',
            );
          }
          result = res.data;
        }
        commit('setExecuteResult', result);
      } catch (e) {
        commit(
          'setExecuteError',
          e.message || 'Execute failed',
        );
      } finally {
        commit('setIsExecuting', false);
      }
    },

    initEditFromGenerated({ commit, state }) {
      const report = state.generatedReport;
      if (report) {
        commit('setEditXml', report.reportXml || '');
        commit('setEditVm', report.reportVm || '');
        commit(
          'setEditReportObjects',
          JSON.parse(
            JSON.stringify(report.reportObjects || []),
          ),
        );
      }
      commit('setEditReportName', state.reportName);
      commit('setEditDescription', state.description);
      commit('setEditRenderType', state.reportRenderType);
      commit('setIsEditDirty', false);
      commit('setUpdateSuccess', false);
    },
  },

  getters: {
    canGenerate: (state) => (
      state.description
      && state.description.trim().length > 10
    ),
    canPreview: (state) => (
      state.generatedReport
      && state.validationStatus === 'VALID'
      && !state.isPreviewing
    ),
    matchedCategoryId: (state) => {
      const categories = state.reportCategories;
      if (!categories || !categories.length) return 273; // fallback
      const desc = (state.description || '').toLowerCase();
      const name = (state.reportName || '').toLowerCase();
      const text = `${desc} ${name}`;
      // Try to match keywords from category names/descriptions
      let bestMatch = null;
      let bestScore = 0;
      categories.forEach((cat) => {
        const catName = (cat.reportsCategoryName || '').toLowerCase();
        const catDesc = (cat.reportsCategoryDescription || '').toLowerCase();
        let score = 0;
        // Check if category name appears in description/name
        if (text.includes(catName)) score += 10;
        if (text.includes(catDesc)) score += 10;
        // Check individual words
        const catWords = `${catName} ${catDesc}`.split(/\s+/);
        catWords.forEach((word) => {
          if (word.length > 2 && text.includes(word)) score += 3;
        });
        // Check common keywords mapping
        const keywords = {
          production: ['production', 'output', 'produced', 'target', 'oee', 'efficiency', 'machine'],
          downtime: ['downtime', 'stoppage', 'breakdown', 'idle', 'stop'],
          quality: ['quality', 'rejection', 'reject', 'defect', 'scrap', 'rework', 'fpy'],
          performance: ['performance', 'speed', 'cycle', 'utilization', 'benchmark'],
          utility: ['utility', 'energy', 'power', 'water', 'consumption'],
        };
        const kwList = keywords[catName] || [];
        kwList.forEach((kw) => {
          if (text.includes(kw)) score += 5;
        });
        if (score > bestScore) {
          bestScore = score;
          bestMatch = cat;
        }
      });
      return bestMatch ? bestMatch.id : categories[0].id;
    },
    canSave: (state) => (
      state.generatedReport
      && state.validationStatus === 'VALID'
      && !state.isSaving
      && !state.isSaved
    ),
    canEdit: (state) => !!state.generatedReport,
    canExecute: (state) => (
      state.isSaved
      && state.reportName
      && state.reportName.trim().length > 0
      && !state.isExecuting
    ),
    reportObjectCount: (state) => (
      state.generatedReport
        ? state.generatedReport.reportObjects.length
        : 0
    ),
    designParamsList: (state) => (
      state.generatedReport
        ? state.generatedReport.designParams
        : []
    ),
    velocityParamsList: (state) => (
      state.generatedReport
        ? state.generatedReport.velocityParams
        : []
    ),
  },
});
