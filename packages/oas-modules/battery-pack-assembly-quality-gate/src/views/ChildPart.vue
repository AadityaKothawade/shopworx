<template>
  <v-flex>
    <v-card class="pa-1">
      <v-card-title>
        <strong>{{ title }}</strong>
        </v-card-title>
      <v-divider></v-divider>
      <v-card-text class="pb-0">
        <v-col v-for="item in childPartData" :key="item.key">
            <v-row>
              <v-col cols="4" class="mt-1 pa-0">
                <span><strong>{{ item.key }}</strong></span>
              </v-col>
              <v-col cols="8" class="pa-0">
              <v-text-field class="ml-4"
                outlined dense v-model="item.value">
              </v-text-field>
            </v-col>
            </v-row>
        </v-col>
      </v-card-text>
    </v-card>
  </v-flex>
</template>
<script>

export default {
  name: 'child-part',
  props: {
    title: String,
    childPartData: [],
  },
};
</script>
<style>

</style>
