<template>
  <validation-observer ref="form">
    <v-form @submit="onSaveAndExit()">
      <v-container fluid>
        <v-row
          justify="center"
          :no-gutters="$vuetify.breakpoint.smAndDown"
        >
          <v-col cols="12" xl="9" class="text-justify">
            <!-- 1 -->
            <v-card flat class="transparent">
              <v-card-title>Spare Part Details</v-card-title>
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Part Name"
                      v-model="partName"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Part Number"
                      v-model="partName"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Maker"
                      v-model="maker"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Location"
                      v-model="location"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="New Location"
                      v-model="newLocation"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Rack"
                      v-model="rack"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Tray Number"
                      v-model="trayNum"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="2">
                    <v-text-field
                      label="Width"
                      v-model="width"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="2">
                    <v-text-field
                      label="Depth"
                      v-model="depth"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Item Code"
                      v-model="itemCode"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-textarea
                      label="Description"
                      v-model="description"
                      no-resize
                      rows="2"
                      outlined
                    ></v-textarea>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="UOM"
                      v-model="itemCode"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="ROL"
                      v-model="itemCode"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Max"
                      v-model="itemCode"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Quantity"
                      v-model="quantity"
                      outlined
                    ></v-text-field>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
        <v-spacer></v-spacer>
        <v-btn
          outlined
          text
          color="primary"
          class="text-none"
          :disabled="saving"
          @click="exit"
        >
          Cancel
        </v-btn>
        <v-btn
          absolute
          bottom
          right
          outlined
          text
          color="white"
          class="text-none bgColor"
          :loading="savingAndExit"
          type="submit"
        >
          Save
        </v-btn>
      </v-container>
    </v-form>
  </validation-observer>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';

export default {
  name: 'AddPart',
  props: {
    taskAction: String,
  },
  data() {
    return {
      menu: false,
      implementationDateMenu: false,
      finishedDayMenu: false,
      items: [
        'Click Me 1',
        'Click Me 2',
        'Click Me 3',
      ],
      savingAndExit: false,
      savingAndNew: false,
    };
  },
  computed: {
    ...mapState('maintenanceTask', ['selectedTask']),
    ...mapGetters('maintenanceTask', [
      'machineList',
      'solutionList',
    ]),
    ...mapGetters('user', [
      'fullName',
    ]),
    saving() {
      return this.savingAndExit || this.savingAndNew;
    },
  },
  created() {
    console.log('taskType______', this.taskAction);
    this.initTask();
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('maintenanceTask', [
      'createTask',
      'fetchNewlyAddedTask',
      'fetchMachineOperators',
      'fetchSolutionDetails',
      'createTaskDetails',
      'createTaskOperators',
    ]),
    initTask() {
      // this.date = this.taskAction === 'New' ? '' : this.setDate(this.selectedTask.startDate);
      // this.shift = '';
      // this.executor = this.taskAction === 'New' ? '' : this.selectedTask.executor;
      // this.typeOfWork = this.taskAction === 'New' ? '' : this.selectedTask.typeOfWork;
      // this.startTime = '';
      // this.endTime = '';
      // this.responseTime = '';
      // this.step = '';
      // this.line = '';
      // this.subline = '';
      // this.machine = '';
      // this.machineName = '';
      // this.failureClassification = '';
      // this.failureLocation = '';
      // this.faultyParts = '';
      // this.faultCondition = '';
      // this.cause = '';
      // this.treatment = '';
      // this.faultStopTime = '';
      // this.productionDowntime = '';
      // this.postWorkshopStopTime = '';
      // this.finishStatus = '';
      // this.detailedExplaination = '';
      // this.implementation = '';
      // this.implementationInCharge = '';
      // this.implementationDate = '';
      // this.finishedDay = '';
      // this.detailsOfRecurrencePrevention = '';
    },
    setDate(prevDate) {
      return (new Date(prevDate)).toISOString().substr(0, 10);
    },
    clear() {
      this.initTask();
      this.$nextTick(() => {
        this.$refs.form.reset();
      });
    },
    addOperator() {
      this.operators.push(
        {
          name: '',
        },
      );
    },
    addSpareParts() {
      this.spareParts.push(
        {
          partName: '',
          useStatus: '',
          maker: '',
          modelSpecification: '',
          quantityUsed: '',
          remainingQuantity: '',
          partsOrdering: '',
        },
      );
    },
    exit() {
      this.clear();
      this.$router.push({ name: 'smgMaintenanceTask' });
    },
    async onSaveAndExit() {
      const isValid = await this.$refs.form.validate();
      console.log('isValid', isValid);
      console.log('this.$refs.form_____', this.$refs.form);
      if (isValid) {
        this.savingAndExit = true;
        // const created = await this.save();
        // if (created) {
        //   this.exit();
        // }
        this.exit();
        this.savingAndExit = false;
      }
    },
  },
};
</script>

<style scoped>
  .bgColor{
    background-color: blue;
  }
</style>
