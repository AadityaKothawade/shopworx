<template>
  <v-dialog
    scrollable
    persistent
    v-model="dialog"
    max-width="700px"
    transition="dialog-transition"
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-form ref="form" v-model="isValid">
      <v-card>
        <v-card-title primary-title>
          <span>{{ isEdit ? $t('dashboards.editDashboard') : $t('dashboards.addDashboard') }}</span>
          <v-spacer></v-spacer>
          <v-btn icon @click="closeDialog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <v-text-field
            v-model="dashboardData.webAppName"
            :label="$t('dashboards.dashboardName')"
            :rules="nameRules"
            required
            outlined
            dense
            class="mb-2"
          ></v-text-field>
          <v-textarea
            v-model="dashboardData.webAppDescription"
            :label="$t('dashboards.description')"
            outlined
            dense
            rows="3"
            class="mb-2"
          ></v-textarea>
          <v-text-field
            v-model="dashboardData.webAppLink"
            :label="$t('dashboards.link')"
            :rules="linkRules"
            required
            outlined
            dense
            class="mb-2"
            hint="Dashboard URL (e.g., /#/d/custom/dashboard-name)"
          ></v-text-field>
          <v-text-field
            v-model="dashboardData.iconURL"
            :label="$t('dashboards.iconURL')"
            outlined
            dense
            class="mb-2"
            hint="URL to dashboard icon image"
          ></v-text-field>
          <v-select
            v-model="dashboardData.status"
            :items="statuses"
            :label="$t('dashboards.status')"
            item-text="text"
            item-value="value"
            outlined
            dense
            class="mb-4"
          ></v-select>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            text
            class="text-none"
            @click="closeDialog"
          >
            {{ $t('dashboards.cancel') }}
          </v-btn>
          <v-btn
            color="primary"
            class="text-none"
            @click="onSubmit"
            :loading="saving"
            :disabled="!isValid"
          >
            {{ $t('dashboards.save') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-form>
  </v-dialog>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'DashboardDialog',
  props: {
    value: {
      type: Boolean,
      required: true,
    },
    dashboard: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      isValid: false,
      saving: false,
      dashboardData: {
        webAppName: '',
        webAppDescription: '',
        webAppLink: '',
        iconURL: '',
        status: 'ACTIVE',
      },
      statuses: [
        { text: 'ACTIVE', value: 'ACTIVE' },
        { text: 'INACTIVE', value: 'INACTIVE' },
      ],
      nameRules: [
        (v) => !!(v && v.trim()) || this.$t('dashboards.dashboardNameRequired'),
      ],
      linkRules: [
        (v) => !!(v && v.trim()) || this.$t('dashboards.linkRequired'),
      ],
    };
  },
  computed: {
    ...mapState('user', ['activeSite']),
    dialog: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit('input', val);
      },
    },
    isEdit() {
      return !!this.dashboard && !!this.dashboard.id;
    },
  },
  watch: {
    dashboard: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          // Normalize status
          const normalizedStatus = (newVal.status && typeof newVal.status === 'string')
            ? newVal.status.toUpperCase().trim()
            : 'ACTIVE';
          const validStatus = ['ACTIVE', 'INACTIVE'].includes(normalizedStatus) ? normalizedStatus : 'ACTIVE';

          this.dashboardData = {
            webAppName: newVal.webAppName || '',
            webAppDescription: newVal.webAppDescription || '',
            webAppLink: newVal.webAppLink || '',
            iconURL: newVal.iconURL || '',
            status: validStatus,
          };
        } else {
          this.resetForm();
        }
      },
    },
  },
  methods: {
    ...mapActions('dashboards', ['createDashboard', 'updateDashboard']),
    resetForm() {
      this.dashboardData = {
        webAppName: '',
        webAppDescription: '',
        webAppLink: '',
        iconURL: '',
        status: 'ACTIVE',
      };
    },
    async onSubmit() {
      if (!this.$refs.form.validate()) return;
      this.saving = true;
      const payload = {
        ...this.dashboardData,
        siteId: this.activeSite,
      };
      if (this.isEdit) {
        await this.updateDashboard({
          dashboardId: this.dashboard.id,
          payload,
        });
      } else {
        await this.createDashboard(payload);
      }
      this.saving = false;
      if (!this.saving) {
        this.$emit('saved');
      }
    },
    closeDialog() {
      this.dialog = false;
      if (this.$refs.form) {
        this.$refs.form.reset();
      }
      this.resetForm();
    },
  },
};
</script>
