<template>
  <v-flex>
    <v-card class="pa-1">
      <v-card-text>
        <v-row>
          <v-col cols="6" align="center">
            <pre><strong>{{ '&nbsp;' }}</strong></pre>
            <v-row class="pa-3" justify="center" >
              <h1> {{ gunname }} ( {{ nominalTorque }} ) </h1>
            </v-row>
          </v-col>
          <v-col cols="3" align="center">
            <pre><strong>Actual/Total</strong></pre>
            <v-row class="pa-3" justify="center" >
              <h1 :style="torqueingSuccess !== 0 ? {'color': 'green'} :''">
                {{ torqueingSuccess }}</h1>
              <h1>{{ `&nbsp;/ ${torqueingTotal}` }}</h1>
            </v-row>
          </v-col>
          <v-col cols="3" align="center">
            <pre><strong>{{ $t('error') }}</strong></pre>
            <h1 :style="torqueingError !== 0 ? { 'color': 'red'} : ''">
              {{ torqueingError }}</h1>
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
