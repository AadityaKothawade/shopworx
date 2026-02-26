/* eslint-disable no-param-reassign */
<template>
  <v-dialog
    v-model="dialog"
    scrollable
    persistent
    max-width="500px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title class="title font-weight-regular justify-space-between">
        Configure dashboard
        <v-btn small icon @click="dialog = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-select
          dense
          outlined
          class="mt-1"
          v-model="substation"
          :items="substations"
          label="Select sub-station"
        ></v-select>
        <v-select
          dense
          outlined
          :disabled="!substation"
          v-model="gauge"
          :items="parameters"
          label="Select parameter [Gauge chart]"
        ></v-select>
        <v-select
          dense
          multiple
          outlined
          :disabled="!substation"
          v-model="lines"
          :items="parameters"
          label="Select 3 parameters [Line chart]"
        ></v-select>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          class="text-none"
          @click="apply"
          :loading="applying"
          :disabled="disabled"
        >
          Apply
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'ConfigDialog',
  data() {
    return {
      applying: false,
      substation: null,
      gauge: null,
      lines: [],
      parameters: [],
    };
  },
  computed: {
    ...mapState('helper', ['configDrawer']),
    ...mapState('processDashboard', [
      'substations',
      'selectedSubstation',
      'line1Param',
      'line2Param',
      'line3Param',
      'gaugeParam',
      'elements',
    ]),
    disabled() {
      return !this.substation || !this.gauge || this.lines.length !== 3;
    },
    dialog: {
      get() {
        return this.configDrawer;
      },
      set(val) {
        this.setConfigDrawer(val);
      },
    },
  },
  methods: {
    ...mapMutations('helper', ['setConfigDrawer']),
    ...mapMutations('processDashboard', ['setSelectedSubstation']),
    apply() {
      this.applying = true;
      this.setSelectedSubstation(this.substation);
      const query = {
        substation: this.substation,
        gauge: this.gauge,
        lines: this.lines.join(','),
      };
      this.$router.replace({ query }).catch(() => {});
      this.applying = false;
      this.dialog = false;
      this.$emit('on-apply');
    },
  },
  watch: {
    substation(val) {
      if (val) {
        const tagTypes = ['Int', 'Float', 'Double', 'Long'];
        const elem = this.elements
          .find((e) => e.element.elementName === val);
        this.parameters = elem.tags
          .filter((t) => tagTypes.includes(t.emgTagType))
          .map((t) => ({
            text: t.tagDescription,
            value: t.tagName,
          }));
      } else {
        this.parameters = [];
      }
    },
    dialog(val) {
      if (val) {
        this.substation = this.selectedSubstation;
        this.gauge = this.gaugeParam;
        if (this.line1Param && this.line2Param && this.line3Param) {
          this.lines = [
            this.line1Param,
            this.line2Param,
            this.line3Param,
          ];
        } else {
          this.lines = [];
        }
      }
    },
  },
};
</script>
