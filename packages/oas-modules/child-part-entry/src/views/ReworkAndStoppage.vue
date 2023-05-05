<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card class="primary">
      <v-card-title class="pb-1"> </v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="1">
            <v-btn
              small
              class="text-none"
              @click="$router.push({ name: 'childPartEntry' })"
            >
              <v-icon left>mdi-arrow-left</v-icon>
              Back
            </v-btn>
          </v-col>
          <v-col cols="2">
            <div class="white--text">
              {{$t('planId')}} : <span v-if="selectedPlan">{{selectedPlan.planid}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('model')}} : <span v-if="selectedPlan">{{selectedPlan.model}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('customer')}} : <span v-if="selectedPlan">{{selectedPlan.customer}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('partName')}} : <span v-if="selectedPlan">{{selectedPlan.partname}}</span>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card>
      <v-card-text>
        <v-tabs v-model="tab">
          <v-tab
            v-for="item in items"
            :key="item.component"
          >
            {{ item.name }}
          </v-tab>
        </v-tabs>
        <v-tabs-items v-model="tab" style="height:calc(100% - 36px)">
          <v-tab-item
            v-for="item in items"
            :key="item.component"
            style="height:100%"
          >
            <v-card flat style="height:100%">
              <v-card-text style="height:100%" class="px-0">
                <component
                  ref="grid"
                  :is="item.component"
                />
              </v-card-text>
            </v-card>
          </v-tab-item>
        </v-tabs-items>
      </v-card-text>
    </v-card>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';
import Rework from '../components/Rework.vue';
import Stoppage from '../components/Stoppage.vue';

export default {
  name: 'child-part-entry',
  components: {
    Rework,
    Stoppage,
  },
  data() {
    return {
      productCode: null,
      selectedPlan: null,
      textRules: [
        (v) => /^[a-zA-Z0-9,. '":;/-_&%]*$/.test(v)
          || 'Special characters not allowed.',
      ],
      tab: 0,
      items: [{
        name: this.$t('rework'),
        component: 'rework',
      }, {
        name: this.$t('stoppage'),
        component: 'stoppage',
      }],
    };
  },
  async created() {
    this.selectedPlan = await this.fetchPlanById(this.id);
  },
  computed: {
    ...mapState('child-part-entry', ['loading']),
    ...mapState('helper', ['serverTime', 'selectedSubAsset', 'selectedOperator']),
    ...mapGetters('child-part-entry', ['checklistToFill']),
    id() {
      return this.$route.params.id;
    },
  },
  methods: {
    ...mapActions('child-part-entry', [
      'saveData',
      'fetchPlanById',
      'createBulkRecords',
    ]),
    ...mapActions('helper', ['getServerTime']),
    ...mapMutations('helper', ['setAlert']),
  },
};
</script>
