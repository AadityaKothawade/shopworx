<template>
  <v-flex>
    <v-card class="childpart pa-1 ps-0">
      <v-card-text class="pa-0">
        <v-col>
            <v-row>
              <v-col cols="4" class="pa-2">
                <span><h3>{{ item.key }}</h3></span>
              </v-col>
              <v-col cols="8" class="pa-0">
              <v-text-field class="ma-0"
                outlined dense v-model.trim="item.value">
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
    childPartData: Array,
    item: Object,
  },
};
</script>
<style>
.childpart .v-text-field__details {
  display: none;
}
</style>
