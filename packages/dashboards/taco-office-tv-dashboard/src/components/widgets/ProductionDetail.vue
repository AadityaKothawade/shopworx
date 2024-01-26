<template>
  <v-card
    flat
    outlined
    rounded="lg"
    height="100%"
    class="flex d-flex flex-column"
  >
    <v-card-text
      :style="`padding: calc(${scale} * 0.4rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <v-row class="cardHeader text-uppercase"
        :style="`font-size: calc(${scale} * 1rem); background:#c4d79b`"
      >
        <v-col cols="4">
          <div class="py-1">
            {{ $t('tacoOfficeTvDashboard.line') }}
          </div>
        </v-col>
        <v-col cols="2">
          <div class="text-center py-1">
            {{ $t('tacoOfficeTvDashboard.shift') }}
          </div>
        </v-col>
        <v-col cols="2">
          <div class="text-center py-1" >
            {{ $t('tacoOfficeTvDashboard.pdiok') }}
          </div>
        </v-col>
         <v-col cols="2">
          <div class="text-center py-1" >
            {{ $t('tacoOfficeTvDashboard.pding') }}
          </div>
        </v-col>
         <v-col cols="2">
          <div class="text-center py-1" >
            {{ $t('tacoOfficeTvDashboard.pditotal') }}
          </div>
        </v-col>

      </v-row>
      <v-row v-for="sd in shiftData" :key="sd.linename"
      class="valueRows ma-0 pa-0"
      :style="`font-size: calc(${scale} * 1.8rem); border: 1px solid #000;`"
      >
        <v-col cols="4" class="pa-0">
          <div style="background:#ccc0da; padding-left: 10px; ">
            {{ sd.linename }}
          </div>
        </v-col>
        <v-divider thickness="10" color="black" vertical></v-divider>
        <v-col cols="2" class="py-0">
          <div class="text-center" >
            {{ currentShift.split(' ')[1] }}
          </div>
        </v-col>
        <v-divider thickness="10" color="black" vertical></v-divider>
        <v-col cols="2" class="py-0">
          <div class="text-center" >
            {{ sd.ok }}
          </div>
        </v-col>
        <v-divider thickness="10" color="black" vertical></v-divider>
        <v-col cols="2" class="py-0">
          <div class="text-center" >
            {{ sd.notok }}
          </div>
        </v-col>
        <v-divider thickness="10" color="black" vertical></v-divider>
        <v-col cols="2" class="py-0">
          <div class="text-center" >
            {{ sd.total }}
          </div>
        </v-col>
      </v-row>
      <v-row v-for="cus in customerData" :key="cus.customer"
      class="valueRows ma-0 pa-0"
      :style="`font-size: calc(${scale} * 1.8rem); border: 1px solid #000;`"
      >
        <v-col cols="6" class="pa-0">
          <div class="text-center" style="background:#ccc0da; padding-left: 10px;">
            {{ cus.customer }}
          </div>
        </v-col>
        <v-divider thickness="10" color="black" vertical></v-divider>
        <v-col cols="2" class="py-0">
          <div class="text-center" >
            {{ cus.ok }}
          </div>
        </v-col>
        <v-divider thickness="10" color="black" vertical></v-divider>
        <v-col cols="2" class="py-0">
          <div class="text-center" >
            {{ cus.notok }}
          </div>
        </v-col>
        <v-divider thickness="10" color="black" vertical></v-divider>
        <v-col cols="2" class="py-0">
          <div class="text-center" >
            {{ cus.total }}
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'ProductionDetails',
  components: {
  },
  props: {
    scale: {
      type: Number,
      default: 1,
    },
  },
  computed: {
    ...mapState('tacoOfficeTvDashboard', ['shiftData', 'customerData', 'currentShift']),
  },
  watch: {},
  mounted() {},
  methods: {},
};
</script>
<style lang="scss" scoped>
.cardHeader{
  margin: 1px;
  color: #000;
  font-weight: bolder;
}

.valueRows{
  color: #000;
  font-weight: 500;
  margin: 2px !important;
}
</style>
