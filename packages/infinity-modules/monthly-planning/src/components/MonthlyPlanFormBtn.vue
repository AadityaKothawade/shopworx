<template>
  <v-dialog
    v-model="dialog"
    persistent
    max-width="550"
    transition="dialog-transition"
  >
    <template #activator="{ on }">
      <v-btn
        v-on="on"
        small
        color="primary"
        outlined
        class="text-none mr-2"
      >
        <v-icon left small>mdi-calendar-plus</v-icon>
        Add Monthly Plan
      </v-btn>
    </template>
    <v-card>
      <v-card-title class="subtitle-1 font-weight-bold">
        Monthly Planning
        <v-spacer />
        <v-btn icon @click="closeDialog">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-divider />
      <v-card-text class="pt-4">
        <v-form ref="form" v-model="valid">
          <v-autocomplete
            v-model="form.part"
            :items="partList"
            :rules="[rules.required]"
            item-text="partname"
            item-value="partname"
            label="Part *"
            dense
            outlined
            class="mb-2"
          />
          <v-autocomplete
            v-model="form.color"
            :items="colorList"
            :rules="[rules.required]"
            label="Color *"
            dense
            outlined
            class="mb-2"
          />
          <v-text-field
            v-model="form.quantity"
            :rules="[rules.required, rules.positive]"
            label="Planned qty *"
            type="number"
            dense
            outlined
            class="mb-2"
          />
          <v-text-field
            :value="tonnage"
            label="Production in Tonnage"
            dense
            outlined
            readonly
            class="mb-2"
            hint="Quantity x Net Weight (Kg) / 1000 = Tonnage"
            persistent-hint
          />
          <v-menu
            v-model="monthMenu"
            :close-on-content-click="false"
            transition="scale-transition"
            offset-y
            min-width="290px"
          >
            <template #activator="{ on, attrs }">
              <v-text-field
                :value="formattedMonth"
                :rules="[rules.required]"
                label="Month-Year *"
                readonly
                dense
                outlined
                class="mb-2"
                append-icon="mdi-calendar"
                v-bind="attrs"
                v-on="on"
              />
            </template>
            <v-date-picker
              v-model="form.monthYear"
              type="month"
              @input="monthMenu = false"
            />
          </v-menu>
          <v-autocomplete
            v-model="form.machine"
            :items="machineList"
            item-text="machinename"
            item-value="machinename"
            label="Machine (Optional)"
            dense
            outlined
            clearable
            class="mb-2"
          />
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-3">
        <v-spacer />
        <v-btn text class="text-none" @click="closeDialog">
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          class="text-none"
          :disabled="!valid"
          :loading="saving"
          @click="submitPlan"
        >
          <v-icon left small>mdi-check</v-icon>
          Save
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'MonthlyPlanFormBtn',
  data() {
    return {
      dialog: false,
      valid: false,
      saving: false,
      monthMenu: false,
      tonnage: '0.000',
      form: {
        part: null,
        color: null,
        quantity: null,
        weight: null,
        monthYear: null,
        machine: null,
      },
      rules: {
        required: (v) => !!v || 'This field is required',
        positive: (v) => (v && v > 0) || 'Must be > 0',
      },
    };
  },
  computed: {
    ...mapState('monthlyPlanning', ['parts', 'machines']),
    partList() {
      return this.parts || [];
    },
    machineList() {
      return this.machines || [];
    },
    colorList() {
      if (!this.form.part || !this.partList.length) return [];
      const matchedParts = this.partList.filter(
        (p) => p.partname === this.form.part,
      );
      const colors = matchedParts
        .map((p) => p.color || p.colorname)
        .filter((c) => c != null && c !== '');
      return [...new Set(colors)];
    },
    weightList() {
      if (!this.partList.length) return [];
      const weights = this.partList
        .map((p) => p.netweight || p.weight || p.netwt)
        .filter((w) => w != null && w !== '')
        .map((w) => String(w));
      return [...new Set(weights)];
    },
    formattedMonth() {
      if (!this.form.monthYear) return '';
      const [year, month] = this.form.monthYear.split('-');
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ];
      return `${months[parseInt(month, 10) - 1]} ${year}`;
    },
  },
  watch: {
    'form.part': function formPartWatcher(partName) {
      if (!partName) {
        this.form.weight = null;
        this.form.color = null;
        return;
      }
      const selected = this.partList.find(
        (p) => p.partname === partName,
      );
      if (selected) {
        const wt = selected.netweight || selected.weight
          || selected.netwt || '';
        this.form.weight = wt ? String(wt) : null;
        this.form.color = selected.color || selected.colorname || null;
      }
    },
    'form.quantity': function formQtyWatcher() {
      this.updateTonnage();
    },
    'form.weight': function formWeightWatcher() {
      this.updateTonnage();
    },
  },
  methods: {
    ...mapActions('monthlyPlanning', ['submitMonthlyPlan']),
    updateTonnage() {
      const qty = Number(this.form.quantity) || 0;
      const weightKg = parseFloat(this.form.weight) || 0;
      if (!qty || !weightKg) {
        this.tonnage = '0.000';
        return;
      }
      const result = (qty * weightKg) / 1000;
      this.tonnage = result.toFixed(3);
    },
    async submitPlan() {
      if (!this.$refs.form.validate()) return;
      this.saving = true;
      try {
        const assetId = this.$store.state.helper.selectedAssetId
          || this.$store.state.helper.assetId
          || 0;
        const record = {
          partname: this.form.part,
          color: this.form.color,
          quantity: Number(this.form.quantity),
          netweight: this.form.weight || '',
          productionintonnage: parseFloat(this.tonnage) || 0,
          monthyear: this.form.monthYear
            ? parseInt(`${this.form.monthYear.replace('-', '')}01`, 10)
            : 0,
          machinename: this.form.machine || '',
          assetid: assetId,
        };
        await this.submitMonthlyPlan([record]);
        this.resetForm();
        this.dialog = false;
        this.$emit('saved');
      } catch (e) {
        // handle error
      }
      this.saving = false;
    },
    resetForm() {
      this.form = {
        part: null,
        color: null,
        quantity: null,
        weight: null,
        monthYear: null,
        machine: null,
      };
      this.tonnage = '0.000';
      if (this.$refs.form) {
        this.$refs.form.resetValidation();
      }
    },
    closeDialog() {
      this.resetForm();
      this.dialog = false;
    },
  },
};
</script>
