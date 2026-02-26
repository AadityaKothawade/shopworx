<template>
  <v-card>
    <v-card-title>
      <v-text-field
        v-model="search"
        append-icon="mdi-magnify"
        label="Search"
        single-line
        hide-details
      ></v-text-field>
    </v-card-title>
  <v-data-table
    :items="curingPlans"
    :headers="headers"
    :search="search"
    item-key="_id"
    :loading="loading"
    disable-pagination
    hide-default-footer
    fixed-header
    height="calc(100vh - 112px)"
  >
    <template #loading>
      Fetching Curing plans...
    </template>
    <template #no-data>
      <v-container fill-height>
        <v-row
          align="center"
          justify="center"
        >
          <v-col cols="5" align="center">
            <v-img
              :src="require(`@shopworx/assets/illustrations/${notFoundIllustration}.svg`)"
              contain
            />
          </v-col>
          <v-col cols="12" align="center">
            <span class="headline">
              No Curing plans available for today!
            </span>
          </v-col>
        </v-row>
      </v-container>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.curingremainingtime="{ item }">
      <v-chip label :color="getDurationColor(item.curingremainingtime)">
        {{ item.curingremainingtime }}
      </v-chip>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.handlingremainingtime="{ item }">
      <v-chip label :color="getDurationColor(item.handlingremainingtime)">
        {{ item.handlingremainingtime }}
      </v-chip>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.lastcyclestart="{ item }">
      {{ getFormattedDate(item.lastcyclestart) }}
    </template>
    <template #item.lastcycleend="{ item }">
      {{ getFormattedDate(item.lastcycleend) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actualstart="{ item }">
      {{ getFormattedDate(item.actualstart) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actualend="{ item }">
      {{ getFormattedDate(item.actualend) }}
    </template>
     <!-- eslint-disable-next-line -->
    <template #item.scheduledstart="{ item }">
      {{ getFormattedDate(item.scheduledstart) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.scheduledend="{ item }">
      {{ getFormattedDate(item.scheduledend) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actions="{ item }">
      <v-btn small color="secondary" @click="$router.push({
          name: 'curingDetails',
          params: { id: item.planid }
        })">
        <v-icon left small>mdi-open-in-new</v-icon>
        Open
      </v-btn>
    </template>
  </v-data-table>
  </v-card>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'Curing',
  data() {
    return {
      search: '',
      headers: [{
        text: 'OVENS',
        value: 'machinename',
        sortable: false,
      }, {
        text: 'TIRE SR. NO',
        value: 'lastmetalstrip',
        sortable: false,
      }, {
        text: 'TIRE DESCRIPTION',
        value: 'partname',
        sortable: false,
      },
      {
        text: 'PLANNED QTY',
        value: 'plannedquantity',
        sortable: false,
        align: 'right',
        width: '5%',
      }, {
        text: 'REMAINING QTY',
        value: 'remainingquantity',
        sortable: false,
        align: 'right',
        width: '5%',
      }, {
        text: 'CURRENT TIRE CURING START TIME',
        value: 'lastcyclestart',
        sortable: false,
      }, {
        text: 'CURRENT TIRE CURING END TIME',
        value: 'lastcycleend',
        sortable: false,
      },
      {
        text: 'ACTUAL START',
        value: 'actualstart',
        sortable: false,
      }, {
        text: 'ACTUAL END',
        value: 'actualend',
        sortable: false,
      }, {
        text: 'SCHEDULE START',
        value: 'scheduledstart',
        sortable: false,
      }, {
        text: 'SCHEDULE END',
        value: 'scheduledend',
        sortable: false,
      }, {
        text: 'STD. CURING TIME',
        value: 'curingtime',
        sortable: false,
        align: 'right',
      }, {
        text: 'REMAINING CURING TIME',
        value: 'curingremainingtime',
        sortable: true,
        align: 'right',
      }, {
        text: 'STD HT',
        value: 'handlingtime',
        sortable: false,
        align: 'right',
      }, {
        text: 'REMAINING HANDLING TIME',
        value: 'handlingremainingtime',
        sortable: false,
        align: 'right',
      }, {
        text: 'GT READY',
        value: 'gtReady',
        sortable: false,
      }, {
        text: 'COMMENTS',
        value: 'comments',
        sortable: false,
      }, {
        text: '',
        value: 'actions',
        sortable: false,
      }],
    };
  },
  async created() {
    await this.getBusinessTime();
    this.fetchCuringPlans();
    if (!this.startUp) {
      this.startUp = true;
      this.refreshPlan();
    }
  },
  beforeDestroy() {
    clearTimeout(this.timeoutInterval);
  },
  computed: {
    ...mapState('curing', [
      'loading',
      'curingPlans',
    ]),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('curing', ['fetchCuringPlans']),
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(
          new Date(datetime),
          'HH:mm:ss',
        );
      }
      return '-';
    },
    getDurationColor(duration) {
      let color = '';
      if (duration > 20) {
        color = 'success';
      } else if (duration <= 20 && duration > 0) {
        color = 'warning';
      } else {
        color = 'error';
      }
      return color;
    },
    async refreshPlan() {
      await this.fetchCuringPlans();
      clearTimeout(this.timeoutInterval);
      this.timeoutInterval = setTimeout(() => {
        this.refreshPlan();
      }, 30 * 1000);
    },
  },
};
</script>
