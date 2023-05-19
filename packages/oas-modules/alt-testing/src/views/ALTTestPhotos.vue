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
         @click="$emit('buttonClick')">{{ buttonText }}</v-btn>
        </v-col>
        <v-col cols="12" md="10" sm="12">
          <v-col cols="12" v-show="!isLoad">
            <v-row>
              <v-col cols="4" v-for="(image, index) in imageList" :key="index">
                <v-img :src=image.url aspect-ratio="1">
                </v-img>
              </v-col>
            </v-row>
          </v-col>
          <div align="center">
            <v-progress-circular
              v-show="isLoad"
              indeterminate
              color="primary"
              size="50"
            ></v-progress-circular>
          </div>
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
    isLoad: Boolean,
  },
  data() {
    return {};
  },
  methods: {},
};
</script>
