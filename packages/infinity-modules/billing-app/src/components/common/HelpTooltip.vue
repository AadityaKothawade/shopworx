<template>
  <v-tooltip
    :bottom="position === 'bottom'"
    :top="position === 'top'"
    :left="position === 'left'"
    :right="position === 'right'"
    :max-width="maxWidth"
    :color="color"
  >
    <template #activator="{ on, attrs }">
      <v-icon
        :size="iconSize"
        :color="iconColor"
        v-bind="attrs"
        v-on="on"
        class="help-icon"
      >
        {{ icon }}
      </v-icon>
    </template>

    <div class="help-tooltip-content">
      <div v-if="title" class="help-tooltip-title">{{ title }}</div>
      <div class="help-tooltip-text">{{ text }}</div>
      <div v-if="example" class="help-tooltip-example">
        <strong>Example:</strong> {{ example }}
      </div>
    </div>
  </v-tooltip>
</template>

<script>
export default {
  name: 'HelpTooltip',

  props: {
    text: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      default: '',
    },
    example: {
      type: String,
      default: '',
    },
    position: {
      type: String,
      default: 'bottom',
      validator: (value) => ['top', 'bottom', 'left', 'right'].includes(value),
    },
    icon: {
      type: String,
      default: 'mdi-help-circle',
    },
    iconSize: {
      type: [Number, String],
      default: 16,
    },
    iconColor: {
      type: String,
      default: 'grey',
    },
    maxWidth: {
      type: [Number, String],
      default: 300,
    },
    color: {
      type: String,
      default: 'black',
    },
  },
};
</script>

<style scoped>
.help-icon {
  cursor: help;
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.help-icon:hover {
  opacity: 1;
}

.help-tooltip-content {
  padding: 4px 0;
}

.help-tooltip-title {
  font-weight: bold;
  margin-bottom: 4px;
}

.help-tooltip-text {
  line-height: 1.4;
}

.help-tooltip-example {
  margin-top: 8px;
  font-style: italic;
  opacity: 0.9;
}
</style>
