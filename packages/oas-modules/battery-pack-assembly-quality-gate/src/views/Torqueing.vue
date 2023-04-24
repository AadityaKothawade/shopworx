<template>
  <v-flex>
    <v-card class="pa-1">
      <v-card-title>
        <strong>{{ title }}</strong>
        </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row>
          <v-col cols="6" align="center">
            <pre><strong>{{ '&nbsp;' }}</strong></pre>
            <v-row class="pa-3" justify="center" >
              <h1 style="color:green;">{{ torqueingSuccess }}</h1>
              <h1>{{ `&nbsp;/ ${torqueingTotal}` }}</h1>
            </v-row>
          </v-col>
          <v-col cols="6" align="center">
            <pre><strong>{{ $t('error') }}</strong></pre>
            <h1 style="color:red;">{{ torqueingError }}</h1>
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
    title: String,
    torqueingSuccess: String,
    torqueingTotal: String,
    torqueingError: String,
  },
};
</script>
