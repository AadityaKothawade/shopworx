<template>
  <v-flex>
    <v-col class="pa-1" v-for="(item, key) in childPartData" v-bind:key="key">
      <v-card class="childpart pa-1 ps-0">
        <v-card-text class="pa-0">
          <v-col>
              <v-row>
                <v-col cols="4" class="pa-2">
                  <span><h3>{{ item.key }}</h3></span>
                </v-col>
                <v-col cols="8" class="pa-0">
                <v-text-field class="ma-0"
                  ref="focus"
                  outlined dense v-model.trim="item.value"
                  @change="onChangeData($event, item.indexNo)">
                </v-text-field>
              </v-col>
              </v-row>
          </v-col>
        </v-card-text>
      </v-card>
    </v-col>
  </v-flex>
</template>
<script>

export default {
  name: 'child-part',
  props: {
    title: String,
    childPartData: Array,
  },
  created() {
    setTimeout(() => {
      this.$refs.focus[0].focus();
    }, 500);
  },
  methods: {
    onChangeData(value, index) {
      if (this.$refs.focus[+index + 1]) {
        this.$refs.focus[+index + 1].focus();
      } else {
        this.$refs.focus[+index].blur();
      }
    },
  },
};
</script>
<style>
.childpart .v-text-field__details {
  display: none;
}
</style>
