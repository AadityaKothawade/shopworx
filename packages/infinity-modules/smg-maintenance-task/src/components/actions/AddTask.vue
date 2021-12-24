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
              <v-card-title>Maintenance Details</v-card-title>
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="3">
                    <v-menu
                      ref="menu"
                      v-model="menu"
                      :close-on-content-click="false"
                      :return-value.sync="date"
                      transition="scale-transition"
                      offset-y
                      min-width="auto"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          v-model="date"
                          label="Date"
                          prepend-inner-icon="mdi-calendar"
                          readonly
                          v-bind="attrs"
                          v-on="on"
                          outlined
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        v-model="date"
                        no-title
                        scrollable
                      >
                        <v-spacer></v-spacer>
                        <v-btn
                          text
                          color="primary"
                          @click="menu = false"
                        >
                          Cancel
                        </v-btn>
                        <v-btn
                          text
                          color="primary"
                          @click="$refs.menu.save(date)"
                        >
                          OK
                        </v-btn>
                      </v-date-picker>
                    </v-menu>
                  </v-col>
                  <v-col cols="12" sm="2">
                    <v-autocomplete
                        clearable
                        filled
                        label="Shift"
                        v-model="shift"
                        :items="items"
                        :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                        clearable
                        filled
                        label="Executor"
                        v-model="executor"
                        :items="items"
                        :disabled="saving"
                      ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-autocomplete
                      clearable
                      filled
                      label="Type of Work"
                      v-model="typeOfWork"
                      :items="items"
                      :disabled="saving"
                      ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-text-field
                      label="Start Time"
                      type="time"
                      v-model="startTime"
                      outlined
                    ></v-text-field>
                    <!-- <v-time-picker
                      v-model="picker"
                      elevation="15"
                    ></v-time-picker> -->
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-text-field
                      label="End Time"
                      type="time"
                      v-model="endTime"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      filled
                      label="Response Time"
                      v-model="responseTime"
                    ></v-text-field>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
            <v-divider></v-divider>
            <!-- 2 -->
            <v-card flat class="transparent">
              <v-card-title>Location</v-card-title>
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="2">
                    <v-autocomplete
                      clearable
                      filled
                      label="Step"
                      v-model="step"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="2">
                    <v-autocomplete
                      clearable
                      filled
                      label="Line"
                      v-model="line"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="2">
                    <v-autocomplete
                      clearable
                      filled
                      label="Subline"
                      v-model="subline"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="2">
                    <v-autocomplete
                      clearable
                      filled
                      label="Machine"
                      v-model="machine"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      label="Machine Name"
                      v-model="machineName"
                      outlined
                    ></v-text-field>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
            <v-divider></v-divider>
            <!-- 3 -->
            <v-card flat class="transparent">
              <v-card-title>Failure Details</v-card-title>
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Failure Classification"
                      v-model="failureClassification"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Location of Failure"
                      v-model="failureLocation"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Faulty Parts"
                      v-model="faultyParts"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Fault Condition"
                      v-model="faultCondition"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Cause"
                      v-model="cause"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Treatment"
                      v-model="treatment"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-text-field
                      clearable
                      label="Fault Stop Time (min)"
                      v-model="faultStopTime"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-text-field
                      clearable
                      label="Production Downtime (min)"
                      v-model="productionDowntime"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      clearable
                      label="Post-Workshop Stop Time (min)"
                      v-model="postWorkshopStopTime"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-select
                      :items="statusList"
                      filled
                      label="Finished/Not Finished"
                      v-model="finishStatus"
                    ></v-select>
                  </v-col>
                  <v-col cols="12" sm="12">
                    <v-textarea
                    label="Detailed explanation of machine breakdown / Transfer items, etc."
                    v-model="detailedExplaination"
                    outlined
                  ></v-textarea>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
            <v-devider></v-devider>
            <!-- 4 -->
            <v-card flat class="transparent">
              <v-card-title>Recurrence Prevention</v-card-title>
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      clearable
                      label="Implementation of recurrence Prevention"
                      v-model="implementation"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field
                      clearable
                      label="Department In-charge of implementation"
                      v-model="implementationInCharge"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <!-- <v-text-field
                      label="Scheduled Implementation Date"
                      type="date"
                      v-model="implementationDate"
                      prepend-inner-icon="mdi-calendar-check-outline"
                      outlined
                      v-bind="attrs"
                      v-on="on"
                    ></v-text-field> -->
                    <v-menu
                      ref="implementationDateMenu"
                      v-model="implementationDateMenu"
                      :close-on-content-click="false"
                      :return-value.sync="implementationDate"
                      transition="scale-transition"
                      offset-y
                      min-width="auto"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          v-model="implementationDate"
                          label="Scheduled Implementation Date"
                          prepend-inner-icon="mdi-calendar"
                          readonly
                          v-bind="attrs"
                          v-on="on"
                          outlined
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        v-model="implementationDate"
                        no-title
                        scrollable
                      >
                        <v-spacer></v-spacer>
                        <v-btn
                          text
                          color="primary"
                          @click="implementationDateMenu = false"
                        >
                          Cancel
                        </v-btn>
                        <v-btn
                          text
                          color="primary"
                          @click="$refs.implementationDateMenu.save(implementationDate)"
                        >
                          OK
                        </v-btn>
                      </v-date-picker>
                    </v-menu>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <!-- <v-text-field
                      label="Finished Day"
                      type="date"
                      v-model="finishedDay"
                      prepend-inner-icon="mdi-calendar-check-outline"
                      outlined
                      v-bind="attrs"
                      v-on="on"
                    ></v-text-field> -->
                    <v-menu
                      ref="finishedDayMenu"
                      v-model="finishedDayMenu"
                      :close-on-content-click="false"
                      :return-value.sync="finishedDay"
                      transition="scale-transition"
                      offset-y
                      min-width="auto"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          v-model="finishedDay"
                          label="Finished Day"
                          prepend-inner-icon="mdi-calendar"
                          readonly
                          v-bind="attrs"
                          v-on="on"
                          outlined
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        v-model="finishedDay"
                        no-title
                        scrollable
                      >
                        <v-spacer></v-spacer>
                        <v-btn
                          text
                          color="primary"
                          @click="finishedDayMenu = false"
                        >
                          Cancel
                        </v-btn>
                        <v-btn
                          text
                          color="primary"
                          @click="$refs.finishedDayMenu.save(finishedDay)"
                        >
                          OK
                        </v-btn>
                      </v-date-picker>
                    </v-menu>
                  </v-col>
                  <v-col cols="12" sm="12">
                    <v-textarea
                    label="Details of recurrence prevention, etc"
                    v-model="detailsOfRecurrencePrevention"
                    outlined
                  ></v-textarea>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
            <v-divider></v-divider>
            <!-- 5 -->
            <v-card flat class="transparent">
              <v-card-title>Attendants</v-card-title>
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="4">
                    <v-autocomplete
                      clearable
                      filled
                      label="Operator 1"
                      v-model="op1"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-autocomplete
                      clearable
                      filled
                      label="Operator 2"
                      v-model="op2"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-autocomplete
                      clearable
                      filled
                      label="Operator 3"
                      v-model="op3"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-autocomplete
                      clearable
                      filled
                      label="Operator 4"
                      v-model="op4"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-autocomplete
                      clearable
                      filled
                      label="Operator 5"
                      v-model="op5"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-autocomplete
                      clearable
                      filled
                      label="Operator 6"
                      v-model="op6"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
            <v-divider></v-divider>
            <!-- 6 -->
            <v-card flat class="transparent">
              <v-card-title>Spare Replacement</v-card-title>
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="3">
                    <v-autocomplete
                      clearable
                      filled
                      label="Spare Part Name"
                      v-model="partName"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-select
                      :items="useStatusList"
                      filled
                      label="New/Used"
                      v-model="useStatus"
                      :disabled="saving"
                    ></v-select>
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
                    <v-autocomplete
                      clearable
                      filled
                      label="Model No/ Specification"
                      v-model="modelSpecification"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-text-field
                      label="Quantity Used"
                      v-model="quantityUsed"
                      outlined
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-text-field
                      clearable
                      filled
                      label="Remaining Quantity"
                      v-model="remainingQuantity"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="2">
                    <v-autocomplete
                      clearable
                      filled
                      label="Parts Ordering"
                      v-model="partsOrdering"
                      :items="items"
                      :disabled="saving"
                    ></v-autocomplete>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
        <v-btn
          outlined
          color="primary"
          class="text-none"
          :loading="savingAndExit"
          type="submit"
        >
          Save
        </v-btn>
        <v-btn
          text
          color="primary"
          class="text-none"
          :disabled="saving"
          @click="exit"
        >
          Cancel
        </v-btn>
      </v-container>
    </v-form>
  </validation-observer>
</template>

<script>
import { mapActions, mapGetters, mapMutations } from 'vuex';

export default {
  name: 'AddTask',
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
      statusList: [
        'Finished',
        'Not Finished',
      ],
      useStatusList: [
        'New',
        'Used',
      ],
      savingAndExit: false,
      savingAndNew: false,
      // maintenanceDetails: {},
      // locationDetails: {},
      // failureDetails: {},
      // recurrencePrevention: {},
      // attendants: {},
      // spareReplacement: {},
      // task: null,
      date: '',
      shift: '',
      executor: '',
      typeOfWork: '',
      startTime: '',
      endTime: '',
      responseTime: '',
      step: '',
      line: '',
      subline: '',
      machine: '',
      machineName: '',
      failureClassification: '',
      failureLocation: '',
      faultyParts: '',
      faultCondition: '',
      cause: '',
      treatment: '',
      faultStopTime: '',
      productionDowntime: '',
      postWorkshopStopTime: '',
      finishStatus: '',
      detailedExplaination: '',
      implementation: '',
      implementationInCharge: '',
      implementationDate: '',
      finishedDay: '',
      detailsOfRecurrencePrevention: '',
      op1: '',
      op2: '',
      op3: '',
      op4: '',
      op5: '',
      op6: '',
      partName: '',
      useStatus: '',
      maker: '',
      modelSpecification: '',
      quantityUsed: '',
      remainingQuantity: '',
      partsOrdering: '',
    };
  },
  computed: {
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
      this.date = '';
      this.shift = '';
      this.executor = '';
      this.typeOfWork = '';
      this.startTime = '';
      this.endTime = '';
      this.responseTime = '';
      this.step = '';
      this.line = '';
      this.subline = '';
      this.machine = '';
      this.machineName = '';
      this.failureClassification = '';
      this.failureLocation = '';
      this.faultyParts = '';
      this.faultCondition = '';
      this.cause = '';
      this.treatment = '';
      this.faultStopTime = '';
      this.productionDowntime = '';
      this.postWorkshopStopTime = '';
      this.finishStatus = '';
      this.detailedExplaination = '';
      this.implementation = '';
      this.implementationInCharge = '';
      this.implementationDate = '';
      this.finishedDay = '';
      this.detailsOfRecurrencePrevention = '';
      this.op1 = '';
      this.op2 = '';
      this.op3 = '';
      this.op4 = '';
      this.op5 = '';
      this.op6 = '';
      this.partName = '';
      this.useStatus = '';
      this.maker = '';
      this.modelSpecification = '';
      this.quantityUsed = '';
      this.remainingQuantity = '';
      this.partsOrdering = '';
    },
    clear() {
      this.initTask();
      this.$nextTick(() => {
        this.$refs.form.reset();
      });
    },
    // onMachineSelection(machineId) {
    //   if (machineId) {
    //     const machine = this.machineList.find((m) => m.id === machineId);
    //     const {
    //       id,
    //       name,
    //       machinecode,
    //       assetid,
    //     } = machine;
    //     this.task.machineid = id;
    //     this.task.machinename = name;
    //     this.task.machinecode = machinecode;
    //     this.task.assetid = assetid;
    //   } else {
    //     this.task.machineid = '';
    //     this.task.machinename = '';
    //     this.task.machinecode = '';
    //     this.task.assetid = 0;
    //   }
    // },
    // onSolutionSelection(solutionId) {
    //   if (solutionId) {
    //     const solution = this.solutionList.find((m) => m.id === solutionId);
    //     const { id, name, type } = solution;
    //     this.task.solutionid = id;
    //     this.task.solutionname = name;
    //     this.task.solutiontype = type;
    //   } else {
    //     this.task.solutionid = '';
    //     this.task.solutionname = '';
    //     this.task.solutiontype = '';
    //   }
    // },
    exit() {
      this.clear();
      this.$router.push({ name: 'smgMaintenanceTask' });
    },
    // async onSaveAndAddNew() {
    //   this.savingAndNew = true;
    //   const created = await this.save();
    //   if (created) {
    //     this.clear();
    //   }
    //   this.savingAndNew = false;
    // },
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
