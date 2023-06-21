<template>
  <div style="height:100%">
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="2" class="ma-0 pa-0">
            <div class="black--text mt-2 subtitle-1">
              {{$t('reworkReasons')}}
            </div>
          </v-col>
          <v-col cols="4" class="ma-0 pa-0">
            <v-autocomplete
              outlined
              dense
              :items="downtimeReasons"
              item-text="reasonname"
              item-value="reasonname"
              return-object
              v-model="selectedReason"
            ></v-autocomplete>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="2" class="ma-0 pa-0">
            <div class="black--text mt-2 subtitle-1">
              {{$t('hrsLost')}}
            </div>
          </v-col>
          <v-col cols="4" class="ma-0 pa-0">
            <v-text-field
              dense
              type="number"
              outlined
              v-model="hrsLost"
              min="0.1"
              :rules="hrsRules"
              ></v-text-field>
          </v-col>
          <v-spacer></v-spacer>
          <v-col cols="1" class="my-0 py-0">
            <v-btn
              class="text-none"
              color="primary"
              @click="save"
              :disabled="selectedReason === null || (!hrsLost || +hrsLost === 0)"
            >
            {{$t('save')}}
            </v-btn>
          </v-col>
        </v-row>
        <v-data-table
          :items="reworkData"
          :headers="headers"
          disable-pagination
          hide-default-footer
          fixed-header
        >
          <!-- eslint-disable-next-line -->
          <template v-slot:item.actions="{ item }">
            <v-icon
              small
              @click="deleteItem(item)"
            >
              mdi-delete
            </v-icon>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>

import { mapState, mapActions, mapMutations } from 'vuex';

export default {
  name: 'Rework',
  data() {
    return {
      selectedReason: null,
      hrsLost: 0,
      headers: [
        {
          text: this.$t('createdAt'),
          value: 'createdTimestamp',
        },
        {
          text: this.$t('reasonName'),
          value: 'reasonname',
        },
        {
          text: this.$t('reasonCode'),
          value: 'reasoncode',
        },
        {
          text: this.$t('hrsLost'),
          value: 'hourslost',
        },
        {
          text: '',
          value: 'actions',
          sortable: false,
        },
      ],
      selectedPlan: null,
      hrsRules: [
        (v) => !!v || 'This field is required',
        (v) => (v && v <= 24) || 'Hours lost should not be above 24',
      ],
    };
  },
  props: {
  },
  async created() {
    this.selectedPlan = await this.fetchPlanById(this.id);
    await this.fetchDowntimeReasons();
    await this.fetchQualityAndStoppage();
  },
  computed: {
    ...mapState('assembly-production', [
      'downtimeReasons',
      'qualityAndStoppage',
    ]),
    ...mapState('helper', ['serverTime', 'selectedSubAsset', 'selectedOperator']),
    id() {
      return this.$route.params.id;
    },
    reworkData() {
      return this.qualityAndStoppage.filter((data) => data.type === 'stoppage');
    },
  },
  methods: {
    ...mapActions('assembly-production', [
      'fetchDowntimeReasons',
      'fetchPlanById',
      'createRecord',
      'fetchQualityAndStoppage',
      'deleteRecordById',
    ]),
    ...mapActions('helper', ['getServerTime']),
    ...mapMutations('helper', ['setAlert']),
    checkTotaltime() {
      let totalTime = this.qualityAndStoppage
        .reduce((acc, cur) => {
          const { hourslost } = cur;
          // eslint-disable-next-line
          acc += hourslost || 0;
          return acc;
        }, 0);
      totalTime += +this.hrsLost;
      if (totalTime > 24) {
        return false;
      }
      return true;
    },
    async save() {
      const check = this.checkTotaltime();
      if (!check) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'timeError',
        });
        this.hrsLost = 0;
        return false;
      }
      const {
        planid,
        partname,
        linename,
        model,
        variant,
        customer,
      } = this.selectedPlan;
      const {
        reasonname,
        reasoncode,
        category,
        department,
      } = this.selectedReason;
      await this.getServerTime();
      const payload = {
        machinename: this.selectedSubAsset,
        hourslost: +this.hrsLost,
        duration: (+this.hrsLost * 3600000),
        planid,
        partname,
        linename,
        model,
        variant,
        customer,
        reasonname,
        reasoncode,
        category,
        department,
        timestamp: new Date(this.serverTime).getTime(),
        assetid: this.selectedPlan.assetid,
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
        type: 'stoppage',
      };
      const created = await this.createRecord({
        elementName: 'qualityandstoppage',
        payload,
      });
      if (created) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'recordCreated',
        });
        this.selectedReason = null;
        this.hrsLost = 0;
        await this.fetchQualityAndStoppage();
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'recordCreationError',
        });
      }
      return true;
    },
    async deleteItem(item) {
      if (await this.$root.$confirm.open(
        this.$t('confirmDeleteTitle'),
        this.$t('confirmDeleteSubtitle'),
      )) {
        const deleted = await this.deleteRecordById({
          id: item._id,
        });
        if (deleted) {
          this.setAlert({
            show: true,
            type: 'success',
            message: 'recordDeleted',
          });
          await this.fetchQualityAndStoppage();
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'recordDeletionError',
          });
        }
      }
    },
  },
};

</script>
