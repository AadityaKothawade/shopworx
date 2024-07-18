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
                      <v-text-field
                        :label="$t('planning.partName')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.partName"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="partNumber"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.partNumber')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.partNumber"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="runnerWeight"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.runnerWeight')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.runnerWeight"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="costPrice"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.costPrice')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.costPrice"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="rawMaterialList"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.rawMaterialList')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.rawMaterialList"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="dimentions"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.dimentions')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.dimentions"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="color"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.color')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.color"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="grossWeight"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.grossWeight')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.grossWeight"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="grossWeight"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.grossWeight')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.netWeight"
                        hide-details="auto"
                      ></v-text-field>
                    </validation-provider>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <validation-provider
                      name="semiFinishedGoodCode"
                      #default="{ errors }"
                    >
                      <v-text-field
                        :label="$t('planning.semiFinishedGoodCode')"
                        type="text"
                        :disabled="saving"
                        :error-messages="errors"
                        outlined
                        v-model="formData.semiFinishedGoodCode"
                        hide-details="auto"
                      ></v-text-field>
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
                  {{ $t('planning.generatePartMatrix') }}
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
export default {
  name: 'AddPart',
  data() {
    return {
      formData: {
        assetid: 2,
      },
      submitPartMatrix: false,
    };
  },
  computed: {
    saving() {
      return this.submitPartMatrix;
    },
  },
  methods: {
    exit() {
      this.clear();
      this.$emit('closePartDialog');
    },
    clear() {
      this.formData = {};
    },
    onSaveAndExit() {
      this.$emit('dateToSave', this.formData);
    },
  },
};
</script>
