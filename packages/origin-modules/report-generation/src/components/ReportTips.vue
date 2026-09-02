<template>
  <v-card
    class="tips-card elevation-2 rounded-lg"
    outlined
  >
    <v-card-title class="pb-2">
      <v-icon left color="amber darken-2">
        mdi-lightbulb-on-outline
      </v-icon>
      <span class="text-subtitle-1 font-weight-medium">
        {{ $t('reportGeneration.tips') }}
      </span>
    </v-card-title>
    <v-card-text>
      <v-list dense class="transparent">
        <v-list-item
          v-for="(tip, i) in tips"
          :key="i"
          class="px-0"
        >
          <v-list-item-icon class="mr-3 my-2">
            <v-icon small :color="tipColors[i]">
              {{ tipIcons[i] }}
            </v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title class="text-body-2 tw">
              {{ tip }}
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
      <v-divider class="my-3" />
      <div class="text-caption font-weight-medium mb-2">
        Example descriptions:
      </div>
      <v-chip
        v-for="(ex, i) in examples"
        :key="i"
        small
        outlined
        class="mr-2 mb-2 ex-chip"
        @click="useExample(ex)"
      >
        <v-icon left x-small>mdi-lightning-bolt</v-icon>
        {{ ex.label }}
      </v-chip>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapMutations } from 'vuex';

export default {
  name: 'ReportTips',
  data() {
    return {
      tipColors: ['blue', 'green', 'orange', 'purple'],
      tipIcons: [
        'mdi-clock-outline',
        'mdi-format-list-bulleted',
        'mdi-sort-ascending',
        'mdi-filter-outline',
      ],
      examples: [
        {
          label: 'Machine downtime weekly',
          description: 'Show total machine downtime'
            + ' per machine per shift for the'
            + ' last 7 days, grouped by reason',
          name: 'machine_downtime_weekly',
        },
        {
          label: 'Daily production summary',
          description: 'Show daily production count'
            + ' vs target for all machines,'
            + ' sorted by date descending',
          name: 'daily_production_summary',
        },
        {
          label: 'Quality rejection analysis',
          description: 'Analyze rejection counts by'
            + ' reason code per machine for the'
            + ' current month, show top 10',
          name: 'quality_rejection_analysis',
        },
      ],
    };
  },
  computed: {
    tips() {
      return [
        this.$t('reportGeneration.tip1'),
        this.$t('reportGeneration.tip2'),
        this.$t('reportGeneration.tip3'),
        this.$t('reportGeneration.tip4'),
      ];
    },
  },
  methods: {
    ...mapMutations('reportGeneration', [
      'setDescription',
      'setReportName',
    ]),
    useExample(ex) {
      this.setDescription(ex.description);
      this.setReportName(ex.name);
    },
  },
};
</script>

<style scoped>
.theme--light .tips-card {
  background: linear-gradient(
    135deg, #fffde7 0%, #fff8e1 100%
  );
}
.theme--dark .tips-card {
  background: linear-gradient(
    135deg, #3e2723 0%, #4e342e 100%
  );
}
.ex-chip { cursor: pointer; }
.tw { white-space: normal !important; }
</style>
