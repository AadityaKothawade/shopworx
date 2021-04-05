<template>
<!-- eslint-disable -->
  <div class="dashboard-layout" style="padding: 15px;">
		<div class="widget"
			v-for="widget in widgets"
			v-if="!widget.available"
			:key="widget.id"
			:style="{ top: (widget.y * v) + '%', left: (widget.x * h) + '%', width: (widget.w * h) + '%', height: (widget.h * v) + '%'}"
    >
			<component :is="widget.type.value" :data="widget" :scale="scale" />
		</div>
	</div>
</template>

<script>
/* eslint-disable */
import TextWidget from './widgets/Text.vue';
import ClockWidget from './widgets/Clock.vue';
import DashboardFooterWidget from './widgets/DashboardFooter.vue';

export default {
  name: 'DashboardLayout',
  props: [ 'layout', 'widgets', 'scale' ],
  components: {
    TextWidget,
	  ClockWidget,
    DashboardFooterWidget,
  },
	data() {
		return {
			v: 0,
			h: 0,
		}
	},
	watch: {
		'layout.cols'() {
			this.calc();
		},
		'layout.rows'() {
			this.calc();
		}
	},
	created() {
		this.calc();
	},
	methods: {
		calc() {
			this.v = 100 / this.layout.rows;
			this.h = 100 / this.layout.cols;
		},
	}
};
</script>
<style lang="scss">
.dashboard-layout {
	height: 100%;
	flex: 1 1 auto;
	position: relative;
	margin: 0;
	overflow: hidden;
	&, * {
		box-sizing: border-box;
	}
    .widget {
		padding: 5px;
        position: absolute;
		> * {
			height: 100%;
			display: inline-block;
		}
    }
}
</style>
