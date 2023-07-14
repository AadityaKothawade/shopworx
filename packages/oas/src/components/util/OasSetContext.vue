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
          <v-autocomplete v-if="assetKey && assetKey === 'linename'"
            v-model="selectedSubAst"
            :items="filteredMachine"
            outlined
            dense
            label="Select Machine"
          ></v-autocomplete>
          <v-autocomplete v-if="subMachine.length && selectedSubAst
            && filteredSubMachine.length && assetKey && assetKey === 'linename'"
            v-model="selectedSubAstSubMachine"
            :items="filteredSubMachine"
            outlined
            dense
            label="Select Sub Machine"
          ></v-autocomplete>
          <v-autocomplete
            outlined
            dense
            return-object
            label="Select Operator"
            item-text="operatorname"
            item-value="operatorname"
            v-model="selectedOptr"
            :items="operators"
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
          :disabled="selectedOptr === null"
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
      subMachine: [],
      lines: [],
      operators: [],
      // selectedOperator: null,
      allMachinesData: [],
    };
  },
  async created() {
    // this.setOasLoading(true);
    const machines = await this.getRecords({ elementName: 'machine', query: '?sortquery=sequence==1' });
    if (machines.length) {
      this.allMachinesData = machines;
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
    const subMachine = await this.getRecords({ elementName: 'submachine', query: '?sortquery=channelorder==1' });
    if (subMachine && subMachine.length) {
      this.subMachine = subMachine;
    }
    const operators = await this.getRecords({ elementName: 'operator' });
    if (operators.length) {
      this.operators = operators.map((op) => ({
        operatorname: op.operatorname,
        operatorcode: op.operatorcode,
      }));
    }
    // this.setOasLoading(false);
  },
  computed: {
    ...mapState('helper', [
      'contextDialog',
      'selectedAsset',
      'selectedSubAsset',
      'selectedSubMachine',
      'selectedOperator',
      'isContextSet',
      'assetKey',
    ]),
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
    selectedSubAst: {
      get() {
        return this.selectedSubAsset;
      },
      set(val) {
        this.setSelectedSubAsset(val);
      },
    },
    selectedSubAstSubMachine: {
      get() {
        return this.selectedSubMachine;
      },
      set(val) {
        this.setSelectedSubMachine(val);
      },
    },
    selectedOptr: {
      get() {
        if (this.selectedOperator !== null && typeof this.selectedOperator === 'string') {
          return JSON.parse(this.selectedOperator);
        }
        return this.selectedOperator;
      },
      set(val) {
        if (val !== null && typeof val === 'string') {
          val = JSON.parse(val);
        }
        this.setSelectedOperator(val);
      },
    },
    buttonName() {
      if (this.isContextSet && this.selectedOptr) {
        const { operatorname } = this.selectedOptr;
        let btnText = `${this.selectedAst} | ${operatorname}`;
        if (this.selectedSubAst && this.selectedSubAst !== 'null') {
          btnText = `${this.selectedAst} | ${this.selectedSubAst} | ${operatorname}`;
        }
        return btnText;
      }
      return 'Select assets';
    },
    filteredMachine: {
      get() {
        let filteredMac = [];
        if (this.assetKey === 'linename' && this.selectedAst) {
          filteredMac = this.allMachinesData.filter((mac) => mac.linename === this.selectedAsset);
          filteredMac = [...new Set(filteredMac.map((mac) => mac.machinename))];
        } else {
          filteredMac = [...new Set(this.allMachinesData.map((mac) => mac.machinename))];
        }
        if (!this.selectedSubAst && filteredMac.length) {
          [this.selectedSubAst] = filteredMac;
        }
        return filteredMac;
      },
    },
    filteredSubMachine: {
      get() {
        let filteredMac1 = [];
        if (this.assetKey === 'linename' && this.selectedAsset && this.selectedSubAsset) {
          filteredMac1 = this.subMachine.filter((mac) => mac.linename === this.selectedAsset
          && mac.machinename === this.selectedSubAsset);
          filteredMac1 = [...new Set(filteredMac1.map((mac) => mac.submachine))];
        } else {
          filteredMac1 = [...new Set(this.subMachine.map((mac) => mac.submachine))];
        }
        if (!this.selectedSubAstSubMachine && filteredMac1.length) {
          [this.selectedSubAstSubMachine] = filteredMac1;
        }
        return filteredMac1;
      },
    },
  },
  methods: {
    ...mapActions('element', ['getRecords']),
    ...mapMutations('helper', [
      'setOasLoading',
      'setSelectedAsset',
      'setContextDialog',
      'setIsContextSet',
      'setSelectedSubAsset',
      'setSelectedSubMachine',
      'setSelectedOperator',
    ]),
    save() {
      localStorage.setItem(this.assetKey, this.selectedAst);
      localStorage.setItem('selectedSubAsset', this.selectedSubAsset);
      localStorage.setItem('selectedOperator', JSON.stringify(this.selectedOptr));
      // this.setSelectedAsset(this.selectedAsset);
      for (let i = 0; i < this.allMachinesData.length; i += 1) {
        if (this.allMachinesData[i].machinename === this.selectedSubAsset
        && this.allMachinesData[i].linename === this.selectedAst) {
          localStorage.setItem('selectedAssetId', this.allMachinesData[i].assetid);
          localStorage.setItem('selectedLineCode', this.allMachinesData[i].linecode);
          localStorage.setItem('selectedMachineDetails', JSON.stringify(this.deleteRawFields(this.allMachinesData[i])));
        }
      }
      const subMachineArr = [];
      if (this.subMachine.length) {
        const filteredMac1 = this.subMachine.filter((mac) => mac.linename === this.selectedAsset
          && mac.submachine === this.selectedSubAstSubMachine);
        for (let i = 0; i < filteredMac1.length; i += 1) {
          subMachineArr.push(this.deleteRawFields(filteredMac1[i]));
        }
      }
      localStorage.setItem('selectedSubMachineDetails', JSON.stringify(subMachineArr));
      this.setIsContextSet(true);
      this.$emit('onSuccess');
      this.setContextDialog(false);
      window.location.reload();
    },
    deleteRawFields(data) {
      delete data._id;
      delete data.siteId;
      delete data.elementId;
      delete data.customerId;
      delete data.userId;
      delete data.createdTimestamp;
      delete data.modifiedtimestamp;
      delete data.questions;
      return data;
    },
  },
};
</script>
