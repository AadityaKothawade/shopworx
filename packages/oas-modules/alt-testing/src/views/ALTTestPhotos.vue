<template>
  <div>
    <v-card class="pa-1">
      <v-card-title>
        <strong>{{ title }}</strong>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text>
        <v-row>
        <v-col cols="3" md="2" sm="3">
         <v-btn class="text-none" color="secondary"
         @click="buttonClick">{{ buttonText }}</v-btn>
        </v-col>
        <v-col cols="12" md="10" sm="12">
          <v-col cols="12">
            <v-row>
              <v-col cols="4" v-for="image in imageList" :key="image">
                <div>
                  <v-img
                  class="product_image" :src=image>
                  </v-img>
                </div>
              </v-col>
            </v-row>
          </v-col>
        </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>

export default {
  name: 'alt-test-photos',
  props: {
    title: String,
    imageList: Array,
    buttonText: String,
    buttonClick: Function,
  },
  data() {
    return {};
  },
  methods: {},
};
</script>
