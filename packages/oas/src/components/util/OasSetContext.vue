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
        Select machine and operator
      </v-card-title>
      <v-card-text class="pa-2">
         <v-autocomplete
            v-model="selectedMac"
            :items="machines"
            outlined
            dense
            label="Select Machine"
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
          :disabled="!selectedMac && !selectedOperator"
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
      operators: [],
      selectedOperator: null,
    };
  },
  async created() {
    // this.setOasLoading(true);
    const machines = await this.getRecords({ elementName: 'machine' });
    if (machines.length) {
      this.machines = machines.map((mac) => mac.machinename);
      if (!this.selectedMac) {
        [this.selectedMac] = this.machines;
      }
    }
    // this.setOasLoading(false);
  },
  computed: {
    ...mapState('helper', ['contextDialog', 'selectedMachine', 'isContextSet']),
    dialog: {
      get() {
        return this.contextDialog;
      },
      set(val) {
        this.setContextDialog(val);
      },
    },
    selectedMac: {
      get() {
        return this.selectedMachine;
      },
      set(val) {
        this.setSelectedMachine(val);
      },
    },
    buttonName() {
      if (this.isContextSet) {
        return `${this.selectedMac}, ${this.selectedOperator}`;
      }
      return 'Select machine and operator';
    },
  },
  methods: {
    ...mapActions('element', ['getRecords']),
    ...mapMutations('helper', [
      'setOasLoading',
      'setSelectedMachine',
      'setContextDialog',
      'setIsContextSet',
    ]),
    save() {
      localStorage.setItem('selectedMachine', this.selectedMachine);
      // this.setSelectedMachine(this.selectedMachine);
      this.setIsContextSet(true);
      this.$emit('onSuccess');
      this.setContextDialog(false);
      window.location.reload();
    },
  },
};
</script>
