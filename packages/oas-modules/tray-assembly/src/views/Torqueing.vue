<template>
  <v-flex>
    <v-card class="pa-0">
      <v-card-text class="pt-1 pb-1">
        <v-row>
          <v-col cols="6" align="start">
            <pre><strong>{{ '&nbsp;' }}</strong></pre>
            <v-row class="pa-1" justify="start" >
              <h3> {{ gunname }} ( {{ nominalTorque }} ) </h3>
            </v-row>
          </v-col>
          <v-col cols="3" align="center">
            <pre><strong>Actual/Total</strong></pre>
            <v-row class="pa-3" justify="center" >
              <h3 :style="torqueingSuccess !== 0 ? {'color': 'green'} :''">
                {{ torqueingSuccess }}</h3>
              <h3>{{ `&nbsp;/ ${torqueingTotal}` }}</h3>
            </v-row>
          </v-col>
          <v-col cols="3" align="center">
            <pre><strong>{{ $t('error') }}</strong></pre>
            <h3 :style="torqueingError !== 0 ? { 'color': 'red'} : ''">
              {{ torqueingError }}</h3>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>

<script>
export default {
  name: 'torqueing',
  props: {
    nominalTorque: String,
    gunname: String,
    title: String,
    torqueingSuccess: Number,
    torqueingTotal: Number,
    torqueingError: Number,
  },
};
</script>
