<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="4">
            <v-autocomplete
              dense
              filled
              v-model="selectedType"
              :items="checklistType"
              hide-details
            ></v-autocomplete>
          </v-col>
          <v-col cols="4">
            <v-text-field
              autofocus
              outlined
              dense
              v-model="productCode"
              required
              ref="productInput"
              :label="$t('productCode')"
              @keyup.enter="fetchProduct(productCode)"
              @keyup.tab="fetchProduct(productCode)"
            ></v-text-field>
          </v-col>
          <v-col cols="1">
            <v-btn
              class="text-none"
              color="primary"
              @click="fetchProduct(productCode)"
              :disabled="!productCode"
            >
              {{$t('search')}}
            </v-btn>
          </v-col>
          <v-col cols="1">
            <v-btn
              class="text-none"
              color="error"
              @click="reset"
              :disabled="!productCode"
            >
              {{$t('reset')}}
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card v-if="productDetails" class="mt-1">
      <v-card-text>
        <v-row>
          <v-col cols="4" class="font-weight-bold subtitle-1">
            {{ $t('model') }} : {{ productDetails.model }}
          </v-col>
          <v-col cols="4" class="font-weight-bold subtitle-1">
            {{ $t('createdAt') }} : {{ productDetails.createdTimestamp }}
          </v-col>
          <v-spacer></v-spacer>
          <v-col cols="2">
            <v-btn
              class="text-none"
              color="primary"
              @click="saveData(); productCode = null;"
              :disabled="!productCode || !isValid"
            >
              {{$t('saveChecklist')}}
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card v-if="checklistToFill" class="mt-1"
      style="height:55vh; overflow-y:auto; overflow-x:hidden;">
      <v-form ref="form" v-model="isValid">
        <v-card-text>
          <v-row v-for="(value, key) in checklistToFill" :key="key">
            <v-row class="checklistHeader mx-0 my-1 pa-2">{{ key }}</v-row>
            <div style="width:100%">
              <v-row v-for="item in value" :key="item.parameter" class="ma-0">
                <v-row>
                  <v-col cols="6">
                    {{ item.parameter }}
                  </v-col>
                  <v-col>
                    {{ item.standards }}
                  </v-col>
                  <v-col>
                    {{ item.acceptancecriteria }}
                  </v-col>
                  <v-col>
                    <div v-if="item.inputtype.toLowerCase() === 'text'">
                      <v-text-field
                        outlined
                        dense
                        v-model="item.value"
                        required
                        :label="$t('value')"
                        :rules="textRules"
                        class="inputClass"
                      ></v-text-field>
                    </div>
                    <div v-else>
                      <v-switch
                        v-model="item.value"
                        label="Not Ok/ Ok"
                        class="ma-0 pa-0"
                      ></v-switch>
                    </div>
                  </v-col>
                </v-row>
              </v-row>
            </div>
          </v-row>
        </v-card-text>
      </v-form>
    </v-card>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
  mapGetters,
} from 'vuex';

export default {
  name: 'Checklist',
  data() {
    return {
      productCode: null,
      isValid: false,
      textRules: [
        (v) => /^[a-zA-Z0-9,. '":;/-_&%]*$/.test(v)
          || 'Special characters not allowed.',
      ],
    };
  },
  async created() {
    await this.fetchChecklist();
  },
  computed: {
    ...mapState('checklist', ['loading', 'checklistType', 'selectedChecklist', 'productDetails']),
    ...mapGetters('checklist', ['checklistToFill']),
    selectedType: {
      get() {
        return this.selectedChecklist;
      },
      set(val) {
        this.setProductDetails(null);
        this.setSelectedChecklist(val);
      },
    },
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('checklist', ['fetchChecklist', 'fetchProduct', 'saveData']),
    ...mapMutations('checklist', [
      'setSelectedChecklist',
      'setProductDetails',
      'setSavedChecklist',
    ]),
    reset() {
      this.productCode = null;
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
  },
};
</script>

<style scoped>
.checklistHeader{
  background: green;
  color: #fff;
  width: 100%;
  font-weight: bold;
}

.inputClass{
  height: 60px;
  margin: 0px;
}
</style>
