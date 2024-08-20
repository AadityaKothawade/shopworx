<template>
  <div>
    <validation-observer ref="form" #default="{ handleSubmit }">
    <v-form @submit.prevent="handleSubmit(onSaveAndAddNew)">
      <v-container fluid>
        <v-row
          justify="center"
          :no-gutters="$vuetify.breakpoint.smAndDown"
        >
          <v-col cols="12" xl="9" class="text-justify">
            <v-card flat class="transparent">
              <v-card-text class="pt-0">
                <v-row>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="partName"
                      #default="{ errors }"
                    >
                      <v-select
                        outlined
                        :error-messages="errors"
                        item-value="partname"
                        item-text="partname"
                        label="Select Parts"
                        v-model="selectedParts"
                        :items="partList"
                        class="basic"
                        multiple
                      >
                        <template v-slot:prepend-item>
                          <v-list-item
                            ripple
                            @click="selectAllParts"
                          >
                            <v-list-item-action>
                              <v-icon :color="selectedParts.length > 0 ? 'indigo darken-4' : ''">
                                {{ partIcon }}
                              </v-icon>
                            </v-list-item-action>
                            <v-list-item-content>
                              <v-list-item-title>
                                Select All
                              </v-list-item-title>
                            </v-list-item-content>
                          </v-list-item>
                        </template>
                        <template v-slot:selection="{ item }">
                          <!-- <span v-if="selectedParts.length > 1">
                            <span>{{ selectedParts.length }}</span>
                          </span> -->
                          <span>
                            <span>{{ item.partname }}</span>
                          </span>
                        </template>
                      </v-select>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="machinename"
                      #default="{ errors }"
                    >
                      <v-select
                        outlined
                        :error-messages="errors"
                        item-value="machinename"
                        item-text="machinename"
                        label="Select Machine"
                        v-model="selectedMachines"
                        :items="machineList"
                         class="basic"
                        multiple
                      >
                        <template v-slot:prepend-item>
                          <v-list-item
                            ripple
                            @click="selectAllMachines"
                          >
                            <v-list-item-action>
                              <v-icon :color="selectedMachines.length > 0 ? 'indigo darken-4' : ''">
                                {{ machineIcon }}
                              </v-icon>
                            </v-list-item-action>
                            <v-list-item-content>
                              <v-list-item-title>
                                Select All
                              </v-list-item-title>
                            </v-list-item-content>
                          </v-list-item>
                        </template>
                        <template v-slot:selection="{ item }">
                          <span>
                            <span>{{ item.machinename}}</span>
                          </span>
                        </template>
                      </v-select>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="moldName"
                      #default="{ errors }"
                    >
                      <v-select
                        outlined
                        :error-messages="errors"
                        item-value="moldname"
                        item-text="moldname"
                        label="Select Molds"
                        v-model="selectedMolds"
                        :items="moldList"
                         class="basic"
                        multiple
                      >
                        <template v-slot:prepend-item>
                          <v-list-item
                            ripple
                            @click="selectAllMolds"
                          >
                            <v-list-item-action>
                              <v-icon :color="selectedMolds.length > 0 ? 'indigo darken-4' : ''">
                                {{ moldIcon }}
                              </v-icon>
                            </v-list-item-action>
                            <v-list-item-content>
                              <v-list-item-title>
                                Select All
                              </v-list-item-title>
                            </v-list-item-content>
                          </v-list-item>
                        </template>
                        <template v-slot:selection="{ item }">
                          <span>
                            <span>{{ item.moldname }}</span>
                          </span>
                        </template>
                      </v-select>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="delayTime"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.delayTime')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.delayTime"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="manPowerCost"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.manPowerCost')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.manPowerCost"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="manufacturingCost"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.manufacturingCost')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.manufacturingCost"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="cavity"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.cavity')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.cavity"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="standardInjectionTime"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.standardInjectionTime')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.standardInjectionTime"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="standardCt"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.standardCt')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.standardCycletime"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                </v-row>
              </v-card-text>
              <v-card-actions>
                <v-btn
                  text
                  color="primary"
                  class="text-none"
                  :disabled="saving"
                  @click="exit"
                >
                  {{ $t('planning.exit') }}
                </v-btn>
                <v-spacer></v-spacer>
                <v-btn
                  outlined
                  color="primary"
                  class="text-none"
                  @click="onSaveAndExit"
                >
                  {{ $t('planning.updateMatrix') }}
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-form>
  </validation-observer>
  </div>
</template>
<script>
import { mapState } from 'vuex';

export default {
  name: 'AddPart',
  data() {
    return {
      formData: {
        assetid: 2,
      },
      selectedParts: [],
      selectedMachines: [],
      selectedMolds: [],
      submitPartMatrix: false,
    };
  },
  computed: {
    ...mapState('productionPlanning', ['parts', 'machines', 'molds']),
    saving() {
      return this.submitPartMatrix;
    },
    partList() {
      return this.parts;
    },
    selectedAllParts() {
      console.log(this.selectedPart);
      return this.selectedParts.length === this.partList.length;
    },
    selectedSomeParts() {
      return this.selectedParts.length > 0 && !this.partList;
    },
    partIcon() {
      if (this.selectedAllParts) return 'mdi-close-box';
      if (this.selectedSomeParts) return 'mdi-minus-box';
      return 'mdi-checkbox-blank-outline';
    },
    machineList() {
      return this.machines;
    },
    selectedAllMachines() {
      console.log(this.selectedPart);
      return this.selectedMachines.length === this.machineList.length;
    },
    selectedSomeMachines() {
      return this.selectedMachines.length > 0 && !this.machineList;
    },
    machineIcon() {
      if (this.selectedAllMachines) return 'mdi-close-box';
      if (this.selectedSomeMachines) return 'mdi-minus-box';
      return 'mdi-checkbox-blank-outline';
    },
    moldList() {
      return this.molds;
    },
    selectedAllMolds() {
      console.log(this.selectedPart);
      return this.selectedMolds.length === this.moldList.length;
    },
    selectedSomeMolds() {
      return this.selectedMolds.length > 0 && !this.moldList;
    },
    moldIcon() {
      if (this.selectedAllMolds) return 'mdi-close-box';
      if (this.selectedSomeMolds) return 'mdi-minus-box';
      return 'mdi-checkbox-blank-outline';
    },
  },
  methods: {
    exit() {
      debugger;
      this.clear();
      this.$emit('closePartDialog');
    },
    clear() {
      this.formData = {};
      this.selectedMolds = [];
      this.selectedPart = [];
      this.selectedMachines = [];
    },
    onSaveAndExit() {
      const obj = {
        formData: this.formData,
        selectedPart: this.selectedPart,
        selectedMachines: this.selectedMachines,
        selectedMolds: this.selectedAllMolds,
      };
      this.$emit('dateToSave', obj);
    },
    selectAllParts() {
      this.$nextTick(() => {
        if (this.selectedAllParts) {
          this.selectedParts = [];
        } else {
          this.selectedParts = this.partList.slice();
        }
      });
    },
    selectAllMachines() {
      this.$nextTick(() => {
        if (this.selectedAllMachines) {
          this.selectedMachines = [];
        } else {
          this.selectedMachines = this.machineList.slice();
        }
      });
    },
    selectAllMolds() {
      this.$nextTick(() => {
        if (this.selectedAllMolds) {
          this.selectedMolds = [];
        } else {
          this.selectedMolds = this.moldList.slice();
        }
      });
    },
  },
};
</script>
<style>
  .v-text-field--box .v-input__slot, .v-text-field--outline .v-input__slot{
    min-height:56px;
  }
  .basic{
    /* width: 200px; */
    height: 56px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
