<template>
    <v-dialog
      v-model="dialog"
      max-width="600"
    >
      <v-card>
        <v-card-title class="headline">Confirmation?
           <v-spacer></v-spacer>
           <v-btn icon small @click="cancleCreation">
           <v-icon>mdi-close</v-icon>
           </v-btn>
        </v-card-title>

        <v-card-text>
          <v-expansion-panels
      flat
      accordion
    >
      <v-expansion-panel v-if="incorrectProtocol.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.INCORRECT_PROTOCOL', incorrectProtocol.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in incorrectProtocol" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="invalidBit.length > 0">
      <v-expansion-panel-header class="pa-0 ma-0 warning--text">
          {{ $t('error.INVALID_BIT', invalidBit.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in invalidBit" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="invalidDataType.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.INVALID_DATA_TYPE', invalidDataType.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in invalidDataType" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="invalidParameterCategory.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.INVALID_PARAMETER_CATEGORY', invalidParameterCategory.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in invalidParameterCategory" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="invalidpaid.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.INVALID_PAID', invalidpaid.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in invalidpaid" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="invalidMultiplicationFactor.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.INVALID_MULTIPLICATION_FACTOR', invalidMultiplicationFactor.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in invalidMultiplicationFactor" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="invalidPLCParameter.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.INVALID_PLC_PARAMETER', invalidPLCParameter.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in invalidPLCParameter" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="invalidNodeId.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.INVALID_NODEID', invalidNodeId.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in invalidNodeId" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="duplicateCombination.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.DULPICATE_COMBINATION_DB', duplicateCombination.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in duplicateCombination" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="duplicateCombinationinList.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.DUPLICATE_COMBINATION_LIST', duplicateCombinationinList.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in duplicateCombinationinList" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="duplicateNames.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.DUPLICATE_NAME', duplicateNames.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in duplicateNames" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
      <v-expansion-panel v-if="duplicateNameFromDB.length > 0">
        <v-expansion-panel-header class="pa-0 ma-0 error--text">
          {{ $t('error.DUPLICATE_NAME_DB', duplicateNameFromDB.length) }}
          </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(data, n) in duplicateNameFromDB" :key="n">{{ data }}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
        </v-card-text>
        <v-card-text v-if="!incorrectProtocol.length &&
          !invalidBit.length &&
          !invalidDataType.length &&
          !invalidParameterCategory.length &&
          !invalidpaid.length &&
          !invalidMultiplicationFactor.length &&
          !invalidPLCParameter.length &&
          !invalidNodeId.length &&
          !duplicateCombination.length &&
          !duplicateCombinationinList.length &&
          !duplicateNames.length &&
          !duplicateNameFromDB.length"
          class="success--text">
          No error found. Please continue
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            class="text-none"
            @click="createParamsBtn"
            :loading="savingData"
            :disabled="(incorrectProtocol.length ||
            invalidBit.length ||
            invalidDataType.length ||
            invalidParameterCategory.length ||
            invalidpaid.length ||
            invalidMultiplicationFactor.length ||
            invalidPLCParameter.length ||
            invalidNodeId.length ||
            duplicateCombination.length ||
            duplicateCombinationinList.length ||
            duplicateNames.length ||
            duplicateNameFromDB.length) ? true : false"
          >
            Continue
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
</template>
<script>
import { mapActions, mapMutations } from 'vuex';

export default {
  name: 'Confirmation-parameter',
  data() {
    return {
      savingData: false,
      dialog: false,
    };
  },
  props: {
    openDialog: {
      type: Boolean,
      default: false,
    },
    incorrectProtocol: {
      type: Array,
      required: true,
    },
    invalidBit: {
      type: Array,
      required: true,
    },
    invalidDataType: {
      type: Array,
      required: true,
    },
    invalidParameterCategory: {
      type: Array,
      required: true,
    },
    invalidpaid: {
      type: Array,
      required: true,
    },
    invalidMultiplicationFactor: {
      type: Array,
      required: true,
    },
    invalidPLCParameter: {
      type: Array,
      required: true,
    },
    invalidNodeId: {
      type: Array,
      required: true,
    },
    duplicateCombination: {
      type: Array,
      required: true,
    },
    duplicateCombinationinList: {
      type: Array,
      required: true,
    },
    duplicateNames: {
      type: Array,
      required: true,
    },
    duplicateNameFromDB: {
      type: Array,
      required: true,
    },
    payloadData: {
      type: Array,
      required: true,
    },
  },
  mounted() {
    this.$root.$on('parameterCreation', (data) => {
      this.dialog = data;
    });
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('parameterConfigurationMes', ['setCreateParam']),
    ...mapActions('parameterConfigurationMes', ['createParameterList']),
    async createParamsBtn() {
      this.savingData = true;
      const createResult = await this.createParameterList(this.payloadData);
      this.dialog = false;
      if (createResult) {
        this.$root.$emit('passedFlagOfValidations', this.payloadData);
        this.setAlert({
          show: true,
          type: 'success',
          message: 'IMPORT_PARAMETER_LIST',
        });
        this.$root.$emit('getListofParams', true);
        this.$root.$emit('clearResponce', true);
      } else {
        this.setCreateParam(false);
        this.setAlert({
          show: true,
          type: 'error',
          message: 'SOMETHING_WRONG_UPLOADING',
        });
      }
      this.savingData = false;
    },
    async cancleCreation() {
      this.$root.$emit('clearResponce', true);
      this.dialog = false;
    },
  },
};
</script>
<style scoped>
  .v-expansion-panel__header {
     color:yellow
  }
</style>
