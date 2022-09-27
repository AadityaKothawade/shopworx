<template>
  <v-dialog
    v-model="dialog"
    scrollable
    persistent
    max-width="500px"
    transition="dialog-transition"
  >
    <template #activator="{ on, attrs }">
      <v-btn
        v-on="on"
        v-bind="attrs"
        color="secondary"
        rounded
        class="text-none"
      >
        <v-icon left small>mdi-account-cog</v-icon>
        {{ buttonName }}
      </v-btn>
    </template>
    <v-card>
      <v-card-title class="title font-weight-regular">
        Select asset
      </v-card-title>
      <v-card-text class="pa-2">
         <v-autocomplete v-if="assetKey && assetKey === 'machinename'"
            v-model="selectedAst"
            :items="machines"
            outlined
            dense
            label="Select Machine"
          ></v-autocomplete>
          <v-autocomplete v-if="assetKey && assetKey === 'linename'"
            v-model="selectedAst"
            :items="lines"
            outlined
            dense
            label="Select Line"
          ></v-autocomplete>
          <v-autocomplete
            v-model="selectedOperator"
            :items="operators"
            outlined
            dense
            label="Select Operator"
          ></v-autocomplete>
      </v-card-text>
      <v-card-actions>
        <v-btn
          text
          class="text-none"
          @click="dialog = false"
        >
          Exit
        </v-btn>
        <v-spacer></v-spacer>
        <v-btn
          class="text-none"
          color="primary"
          @click="save"
          :disabled="!selectedAst && !selectedOperator"
        >
          Save
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';

export default {
  name: 'Selection',
  // components: {
  // },
  data() {
    return {
      machines: [],
      lines: [],
      operators: [],
      selectedOperator: null,
    };
  },
  async created() {
    // this.setOasLoading(true);
    const machines = await this.getRecords({ elementName: 'machine' });
    if (machines.length) {
      this.machines = machines.map((mac) => mac.machinename);
      this.lines = [...new Set(machines.map((mac) => mac.linename))];
      if (!this.selectedAst) {
        if (this.assetKey === 'machinename') {
          [this.selectedAst] = this.machines;
        } else if (this.assetKey === 'linename') {
          [this.selectedAst] = this.lines;
        }
      }
    }
    // this.setOasLoading(false);
  },
  computed: {
    ...mapState('helper', ['contextDialog', 'selectedAsset', 'isContextSet', 'assetKey']),
    dialog: {
      get() {
        return this.contextDialog;
      },
      set(val) {
        this.setContextDialog(val);
      },
    },
    selectedAst: {
      get() {
        return this.selectedAsset;
      },
      set(val) {
        this.setSelectedAsset(val);
      },
    },
    buttonName() {
      if (this.isContextSet) {
        return `${this.selectedAst}, ${this.selectedOperator}`;
      }
      return 'Select assets';
    },
  },
  methods: {
    ...mapActions('element', ['getRecords']),
    ...mapMutations('helper', [
      'setOasLoading',
      'setSelectedAsset',
      'setContextDialog',
      'setIsContextSet',
    ]),
    save() {
      localStorage.setItem(this.assetKey, this.selectedAst);
      // this.setSelectedAsset(this.selectedAsset);
      this.setIsContextSet(true);
      this.$emit('onSuccess');
      this.setContextDialog(false);
      window.location.reload();
    },
  },
};
</script>
