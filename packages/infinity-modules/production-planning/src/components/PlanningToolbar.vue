<template>
  <div>
    <portal to="app-extension">
      <v-toolbar
        flat
        dense
        :color="$vuetify.theme.dark ? '#121212': ''"
      >
        <template v-if="isCalendarView && !isMobile">
          <v-btn
            class="text-none"
            color="primary"
            outlined
            small
            @click="setToday"
          >
            {{ $t('planning.today') }}
          </v-btn>
          <v-btn
            icon
            class="ml-2"
            @click="setPrev"
          >
            <v-icon v-text="'$prev'"></v-icon>
          </v-btn>
          <v-btn
            icon
            class="ml-2"
            @click="setNext"
          >
            <v-icon v-text="'$next'"></v-icon>
          </v-btn>
          <span class="title ml-2" v-if="calendarRef">
            {{ calendarRef.title }}
          </span>
        </template>
        <span class="title" v-else-if="!isMobile">
          {{ date }}
        </span>
        <v-spacer></v-spacer>
        <!-- AI Analysis button -->
        <!-- <v-btn
          small
          color="secondary"
          class="text-none mr-2"
          @click="aiDialog = true"
          :disabled="aiLoading"
        >
          <v-icon left small>mdi-brain</v-icon>
          AI analysis
        </v-btn> -->
        <v-btn
          small
          class="text-none mr-2"
          color="primary"
          :to="{ path: '/erpplan' }"
        >
          <v-icon left small>mdi-plus</v-icon>
          {{ $t('planning.importfromerp') }}
        </v-btn>
        <equipment-change/>
        <v-btn
          small
          class="text-none mr-2"
          color="primary"
          :to="{ name: 'addProductionPlan' }"
        >
          <v-icon left small>mdi-plus</v-icon>
          {{ $t('planning.addPlan') }}
        </v-btn>
        <v-btn
          small
          outlined
          color="primary"
          v-if="!isMobile"
          :to="{ name: 'reorderPlans' }"
          class="text-none mr-2"
        >
          <v-icon left small>mdi-swap-vertical</v-icon>
          {{ $t('planning.reorderPlans') }}
        </v-btn>
        <v-menu bottom right>
          <template #activator="{ on, attrs }">
            <v-btn
              class="text-none mr-2"
              color="primary"
              outlined
              small
              v-bind="attrs"
              v-on="on"
            >
              <span>{{ $t(`planning.${typeToLabel[viewType]}`) }}</span>
              <v-icon right v-text="'mdi-menu-down'"></v-icon>
            </v-btn>
          </template>
          <v-list>
            <v-list-item @click="viewType = 'default'">
              <v-list-item-title>{{ $t('planning.list') }}</v-list-item-title>
            </v-list-item>
            <v-list-item v-if="!isMobile" @click="viewType = 'month'">
              <v-list-item-title>{{ $t('planning.month') }}</v-list-item-title>
            </v-list-item>
            <v-list-item v-if="!isMobile" @click="viewType = 'week'">
              <v-list-item-title>{{ $t('planning.week') }}</v-list-item-title>
            </v-list-item>
            <v-list-item @click="viewType = 'day'">
              <v-list-item-title>{{ $t('planning.day') }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
        <v-badge
          overlap
          bordered
          color="primary"
          icon="mdi-check-outline"
          :value="showBadge"
        >
          <v-btn
            small
            outlined
            color="primary"
            class="text-none"
            @click="toggleDrawer(true)"
          >
            <v-icon small left>mdi-filter-variant</v-icon>
            {{ $t('planning.filters') }}
          </v-btn>
        </v-badge>
      </v-toolbar>
    </portal>
    <!-- AI Analysis dialog -->
    <v-dialog v-model="aiDialog" max-width="800px" persistent>
      <v-card>
        <v-card-title class="headline d-flex align-center">
          <span>AI Production Planning Analysis</span>
          <v-spacer></v-spacer>
          <v-btn icon @click="closeAiDialog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <div class="mb-3 text-body-2">
            Ask any question about your production planning data (example:
            <em>"Which machine has the highest planned production for this week?"</em>).
          </div>
          <v-textarea
            v-model="aiQuestion"
            label="Your question"
            outlined
            auto-grow
            rows="2"
            :disabled="aiLoading"
          ></v-textarea>
          <div class="mt-3 d-flex justify-end">
            <v-btn
              text
              class="text-none mr-2"
              @click="clearAiResults"
              :disabled="aiLoading && !aiAnswer && !aiFormula && !aiChartSeries.length"
            >
              Clear
            </v-btn>
            <v-btn
              color="primary"
              class="text-none"
              @click="analyzeData"
              :loading="aiLoading"
              :disabled="!aiQuestion"
            >
              Analyze
            </v-btn>
          </div>
          <!-- Error -->
          <v-alert v-if="aiError" type="error" dense class="mt-3">
            {{ aiError }}
          </v-alert>
          <!-- Answer + formula -->
          <div v-if="aiAnswer || aiFormula" class="mt-4">
            <div v-if="aiFormula" class="mb-2 font-weight-medium">Formula used:</div>
            <pre
              v-if="aiFormula"
              class="pa-2 grey lighten-4"
              style="white-space: pre-wrap; word-break: break-word;"
            >{{ aiFormula }}</pre>
            <div v-if="aiAnswer" class="mt-3 font-weight-medium">Analysis Results:</div>
            <div v-if="aiAnswer" class="mt-1 ai-answer-container">
              <div v-html="formattedAnswer" class="ai-answer-text"></div>
            </div>
          </div>
          <!-- Simple bar visualization -->
          <div v-if="aiChartSeries && aiChartSeries.length" class="mt-4">
            <div class="mb-2 font-weight-medium">Visualization:</div>
            <!-- Bar Chart Display -->
            <div class="chart-container mb-4">
              <canvas ref="aiChart" width="400" height="200"></canvas>
            </div>
            <!-- Fallback: Simple HTML bars if Chart.js not available -->
            <div v-if="!chartJsAvailable" class="simple-bars">
              <div v-for="(item, idx) in aiChartSeries" :key="idx" class="mb-2">
                <div class="d-flex justify-space-between text-caption mb-1">
                  <span>{{ item.label }}</span>
                  <span>{{ item.value }}</span>
                </div>
                <div class="ai-bar-wrapper">
                  <div class="ai-bar-fill" :style="{ width: item.percentage + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text class="text-none" @click="closeAiDialog">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
<!-- eslint-disable  -->
<script>
import { mapState, mapMutations, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import EquipmentChange from './actions/EquipmentChange.vue';

export default {
  components: { EquipmentChange },
  name: 'PlanningToolbar',
  mounted() {
    // Check if Chart.js is available
    this.chartJsAvailable = typeof window !== 'undefined' && window.Chart;
    if (!this.chartJsAvailable) {
      console.warn('Chart.js not found. Attempting to load from CDN...');
      this.loadChartJs();
    }
  },
  beforeDestroy() {
    // Clean up chart instance
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }
  },
  data() {
    return {
      typeToLabel: {
        default: 'list',
        month: 'month',
        week: 'week',
        day: 'day',
      },
      dialogVisible: false,
      // AI analysis state
      aiDialog: false,
      aiQuestion: '',
      aiLoading: false,
      aiError: '',
      aiAnswer: '',
      aiFormula: '',
      aiChartSeries: [],
      chartInstance: null,
      chartJsAvailable: false,
    };
  },
  computed: {
    ...mapState('productionPlanning', [
      'drawer',
      'view',
      'today',
      'calendarRef',
    ]),
    isMobile() {
      return this.$vuetify.breakpoint.xsOnly;
    },
    ...mapGetters('webApp', ['filters']),
    ...mapGetters('helper', ['locale']),
    ...mapGetters('productionPlanning', ['isCalendarView', 'machinewisePlans']),
    viewType: {
      get() {
        return this.view;
      },
      set(view) {
        this.setView(view);
      },
    },
    showBadge() {
      const isMachineFilter = this.filters.machinename
        && !this.filters.machinename.value.includes('All');
      const isPartFilter = this.filters.partname
        && !this.filters.partname.value.includes('All');
      const isStatusFilter = this.filters.status
        && this.filters.status.value.length !== 4;
      const isStarredFilter = this.filters.starred
        && this.filters.starred.value;
      const isTrialFilter = this.filters.trial
        && this.filters.trial.value;
      return isMachineFilter || isPartFilter || isStatusFilter || isStarredFilter || isTrialFilter;
    },
    date() {
      let dateText = '';
      if (this.filters && this.filters.date && this.filters.date.value) {
        const start = formatDate(
          new Date(this.filters.date.value[0]),
          'PP',
          { locale: this.locale },
        );
        dateText = start;
        let end = '';
        if (this.filters.date.value.length === 2) {
          end = formatDate(
            new Date(this.filters.date.value[1]),
            'PP',
            { locale: this.locale },
          );
        }
        dateText = `${start} - ${end}`;
      }
      return dateText;
    },
    formattedAnswer() {
      if (!this.aiAnswer) return '';

      // Format the answer with proper structure
      return this.formatAnalysisResponse(this.aiAnswer);
    },
  },
  methods: {
    ...mapMutations('productionPlanning', [
      'toggleDrawer',
      'setView',
      'setCalendarFocus',
    ]),
    setToday() {
      this.setCalendarFocus(this.today);
    },
    setPrev() {
      this.calendarRef.prev();
    },
    setNext() {
      this.calendarRef.next();
    },
    // AI dialog helpers
    openAiDialog() {
      console.log('AI Dialog button clicked!');
      console.log('Current aiDialog state:', this.aiDialog);
      this.aiDialog = true;
      this.aiError = '';
      console.log('New aiDialog state:', this.aiDialog);
    },
    closeAiDialog() {
      this.aiDialog = false;
    },
    clearAiResults() {
      this.aiAnswer = '';
      this.aiFormula = '';
      this.aiChartSeries = [];
      this.aiError = '';
      // Destroy existing chart
      if (this.chartInstance) {
        this.chartInstance.destroy();
        this.chartInstance = null;
      }
    },
    /**
     * Format analysis response into structured HTML
     */
    formatAnalysisResponse(text) {
      if (!text) return '';

      let formatted = text;

      // Format numbered lists (1., 2., 3., etc.)
      formatted = formatted.replace(/(\d+\.\s*\*\*[^*]+\*\*:)/g, '<div class="analysis-section"><strong class="section-number">$1</strong>');
      formatted = formatted.replace(/(\d+\.\s*[^:]+:)/g, '<div class="analysis-section"><strong class="section-number">$1</strong>');

      // Format bold text (**text**)
      formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="highlight-text">$1</strong>');

      // Format machine names and technical terms
      formatted = formatted.replace(/"([^"]+)"/g, '<span class="machine-name">"$1"</span>');

      // Format numerical values with units
      formatted = formatted.replace(/(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(units?|grams?|seconds?|%)/gi, '<span class="metric-value">$1 $2</span>');

      // Format conclusions
      formatted = formatted.replace(/(\*\*Conclusion\*\*:)/g, '<div class="conclusion-section"><strong class="conclusion-header">$1</strong>');

      // Close divs for sections
      formatted = formatted.replace(/(\d+\.\s*\*\*[^*]+\*\*:.*?)(?=\d+\.\s*\*\*|$)/gs, '$1</div>');
      formatted = formatted.replace(/(\*\*Conclusion\*\*:.*?)$/gs, '$1</div>');

      // Format line breaks
      formatted = formatted.replace(/\n\n/g, '</p><p>');
      formatted = formatted.replace(/\n/g, '<br>');

      // Wrap in paragraph tags
      if (!formatted.startsWith('<div') && !formatted.startsWith('<p>')) {
        formatted = `<p>${formatted}</p>`;
      }

      return formatted;
    },
    /**
     * Analyze question using backend /ask endpoint
     */
    async analyzeData() {
      this.aiError = '';
      this.aiAnswer = '';
      this.aiFormula = '';
      this.aiChartSeries = [];

      if (!this.aiQuestion) {
        this.aiError = 'Please enter a question.';
        return;
      }

      this.aiLoading = true;

      try {
        const payload = {
          question: this.aiQuestion,
        };

        console.log('===================>');
        const resp = await fetch('http://192.168.1.131/aiagent/ask', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }

        const data = await resp.json();
        const fullAnswer = data.answer || '';
        this.aiAnswer = '';

        // Typing effect: add one character at a time
        for (let i = 0; i < fullAnswer.length; i += 1) {
          this.aiAnswer += fullAnswer.charAt(i);
          // eslint-disable-next-line no-await-in-loop
          await new Promise((resolve) => setTimeout(resolve, 20));
        }

        this.aiFormula = data.formula || '';

        // Handle chart data from backend - ONLY use real data
        if (data.chartData && Array.isArray(data.chartData) && data.chartData.length > 0) {
          console.log('Received chart data from backend:', data.chartData);
          this.aiChartSeries = this.processChartData(data.chartData);
          // Wait for DOM update then create chart
          this.$nextTick(() => {
            this.createChart();
          });
        } else {
          console.log('No chart data received from backend');
          this.aiChartSeries = [];
        }
      } catch (err) {
        this.aiError = 'Failed to analyze production planning data. Please check backend / Bedrock configuration.';
        // eslint-disable-next-line no-console
        console.error('AI analysis error:', err);
      } finally {
        this.aiLoading = false;
      }
    },
    /**
     * Process chart data from backend response
     */
    processChartData(chartData) {
      if (!Array.isArray(chartData) || chartData.length === 0) {
        return [];
      }

      const maxValue = Math.max(...chartData.map((item) => item.value || 0));
      return chartData.map((item) => ({
        label: item.label || item.name || 'Unknown',
        value: item.value || 0,
        percentage: maxValue > 0 ? Math.round((item.value / maxValue) * 100) : 0,
        color: item.color || this.generateRandomColor(),
      }));
    },
    /**
     * Create Chart.js visualization
     */
    createChart() {
      if (!this.chartJsAvailable || !this.$refs.aiChart || !this.aiChartSeries.length) {
        return;
      }

      // Destroy existing chart
      if (this.chartInstance) {
        this.chartInstance.destroy();
      }

      const ctx = this.$refs.aiChart.getContext('2d');

      // Determine chart type based on data
      const chartType = this.determineChartType();
      const chartConfig = {
        type: chartType,
        data: this.getChartData(chartType),
        options: this.getChartOptions(chartType),
      };

      this.chartInstance = new window.Chart(ctx, chartConfig);
    },
    /**
     * Determine the best chart type based on data
     */
    determineChartType() {
      if (this.aiChartSeries.length <= 5) {
        return 'doughnut'; // Pie chart for small datasets
      }
      return 'bar'; // Bar chart for larger datasets
    },
    /**
     * Get chart data configuration
     */
    getChartData(chartType) {
      const labels = this.aiChartSeries.map((item) => item.label);
      const data = this.aiChartSeries.map((item) => item.value);
      const colors = this.aiChartSeries.map((item) => item.color);

      if (chartType === 'doughnut') {
        return {
          labels,
          datasets: [{
            data,
            backgroundColor: colors,
            borderColor: colors.map((color) => this.lightenColor(color, 20)),
            borderWidth: 2,
          }],
        };
      }

      // Bar chart
      return {
        labels,
        datasets: [{
          label: this.getDatasetLabel(),
          data,
          backgroundColor: colors.map((color) => this.addTransparency(color, 0.8)),
          borderColor: colors,
          borderWidth: 2,
        }],
      };
    },
    /**
     * Get appropriate dataset label based on question context
     */
    getDatasetLabel() {
      const question = this.aiQuestion.toLowerCase();
      if (question.includes('rejection') || question.includes('scrap')) {
        return 'Rejection Count';
      }
      if (question.includes('production') || question.includes('output')) {
        return 'Production Output';
      }
      if (question.includes('efficiency') || question.includes('performance')) {
        return 'Performance %';
      }
      if (question.includes('shift')) {
        return 'Shift Data';
      }
      return 'Values';
    },
    /**
     * Add transparency to color
     */
    addTransparency(color, alpha) {
      if (color.startsWith('#')) {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
      return color;
    },
    /**
     * Lighten a color by a percentage
     */
    lightenColor(color, percent) {
      if (!color.startsWith('#')) return color;

      const num = parseInt(color.replace('#', ''), 16);
      const amt = Math.round(2.55 * percent);

      // Extract RGB components without bitwise operators
      const R = Math.floor(num / 65536) + amt;
      const G = Math.floor((num % 65536) / 256) + amt;
      const B = (num % 256) + amt;

      // Clamp values between 0 and 255
      const clampedR = Math.min(255, Math.max(0, R));
      const clampedG = Math.min(255, Math.max(0, G));
      const clampedB = Math.min(255, Math.max(0, B));

      const result = (clampedR * 65536) + (clampedG * 256) + clampedB + 16777216;
      return `#${result.toString(16).slice(1)}`;
    },
    /**
     * Get chart options configuration
     */
    getChartOptions(chartType) {
      const baseOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: chartType === 'doughnut' ? 'right' : 'top',
          },
          title: {
            display: true,
            text: this.getChartTitle(),
            font: {
              size: 16,
              weight: 'bold',
            },
          },
        },
      };

      if (chartType === 'doughnut') {
        return {
          ...baseOptions,
          plugins: {
            ...baseOptions.plugins,
            tooltip: {
              callbacks: {
                label: (context) => {
                  const label = context.label || '';
                  const value = context.parsed || 0;
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const percentage = ((value / total) * 100).toFixed(1);
                  return `${label}: ${value} (${percentage}%)`;
                },
              },
            },
          },
        };
      }

      // Bar chart options
      return {
        ...baseOptions,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: this.getYAxisLabel(),
            },
          },
          x: {
            title: {
              display: true,
              text: this.getXAxisLabel(),
            },
          },
        },
      };
    },
    /**
     * Get dynamic chart title based on question
     */
    getChartTitle() {
      const question = this.aiQuestion.toLowerCase();
      if (question.includes('rejection') || question.includes('scrap')) {
        return 'Rejection Analysis';
      }
      if (question.includes('production') || question.includes('output')) {
        return 'Production Analysis';
      }
      if (question.includes('efficiency') || question.includes('performance')) {
        return 'Performance Analysis';
      }
      if (question.includes('shift')) {
        return 'Shift Analysis';
      }
      if (question.includes('hourly') || question.includes('hour')) {
        return 'Hourly Analysis';
      }
      return 'Data Analysis Results';
    },
    /**
     * Get Y-axis label based on data type
     */
    getYAxisLabel() {
      const question = this.aiQuestion.toLowerCase();
      if (question.includes('rejection') || question.includes('scrap')) {
        return 'Rejection Count';
      }
      if (question.includes('production') || question.includes('output')) {
        return 'Production Units';
      }
      if (question.includes('efficiency') || question.includes('performance')) {
        return 'Percentage (%)';
      }
      return 'Values';
    },
    /**
     * Get X-axis label based on data type
     */
    getXAxisLabel() {
      const question = this.aiQuestion.toLowerCase();
      if (question.includes('machine')) {
        return 'Machines';
      }
      if (question.includes('shift')) {
        return 'Shifts';
      }
      if (question.includes('hourly') || question.includes('hour')) {
        return 'Hours';
      }
      if (question.includes('part') || question.includes('product')) {
        return 'Parts/Products';
      }
      return 'Categories';
    },
    /**
     * Load Chart.js from CDN if not available
     */
    loadChartJs() {
      if (typeof window === 'undefined') return;

      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js';
      script.onload = () => {
        this.chartJsAvailable = true;
        console.log('Chart.js loaded successfully from CDN');
      };
      script.onerror = () => {
        console.warn('Failed to load Chart.js from CDN. Using fallback visualization.');
      };
      document.head.appendChild(script);
    },
    /**
     * Generate random color for chart items
     */
    generateRandomColor() {
      const colors = ['#1976d2', '#388e3c', '#f57c00', '#d32f2f',
        '#7b1fa2', '#00796b', '#455a64', '#e64a19'];
      return colors[Math.floor(Math.random() * colors.length)];
    },
  },
};
</script>
<!-- eslint-disable  -->
<style scoped>
.ai-bar-wrapper {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background-color: #e0e0e0;
  overflow: hidden;
}

.ai-bar-fill {
  height: 100%;
  border-radius: 4px;
  background-color: #1976d2; /* primary */
}

.ai-answer-container {
  background: #f8f9fa;
  border-radius: 1rem;
  padding: 1.5rem;
  border-left: 0.25rem solid #1976d2;
  margin-top: 0.5rem;
  max-width: 100%;
}

.ai-answer-text {
  font-size: 1rem;
  line-height: 1.75;
  color: #2c3e50;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.ai-answer-text .analysis-section {
  margin-bottom: 1.25rem;
  padding: 1rem 1.25rem;
  background: white;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.ai-answer-text .analysis-section:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-1px);
}

.ai-answer-text .section-number {
  color: #1976d2;
  font-weight: 600;
  font-size: 1.1rem;
  display: block;
  margin-bottom: 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e3f2fd;
}

.ai-answer-text .highlight-text {
  color: #1565c0;
  font-weight: 600;
  background: linear-gradient(120deg, #e3f2fd 0%, #e3f2fd 100%);
  background-repeat: no-repeat;
  background-size: 100% 0.2em;
  background-position: 0 88%;
}

.ai-answer-text .machine-name {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #0d47a1;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-weight: 500;
  font-size: 0.9rem;
  border: 1px solid #90caf9;
  display: inline-block;
  margin: 0 0.125rem;
}

.ai-answer-text .metric-value {
  background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
  color: #1b5e20;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.95rem;
  border: 1px solid #81c784;
  display: inline-block;
  margin: 0 0.125rem;
  font-variant-numeric: tabular-nums;
}

.ai-answer-text .conclusion-section {
  background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
  border: 2px solid #ffb74d;
  border-radius: 0.75rem;
  padding: 1.25rem 1.5rem;
  margin-top: 1.5rem;
  position: relative;
  overflow: hidden;
}

.ai-answer-text .conclusion-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #ff8f00, #ffb74d, #ffc107);
}

.ai-answer-text .conclusion-header {
  color: #e65100;
  font-weight: 700;
  font-size: 1.15rem;
  display: block;
  margin-bottom: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.ai-answer-text p {
  margin-bottom: 1rem;
  text-align: justify;
  hyphens: auto;
}

.ai-answer-text p:last-child {
  margin-bottom: 0;
}

.ai-answer-text ul, .ai-answer-text ol {
  padding-left: 1.5rem;
  margin-bottom: 1rem;
}

.ai-answer-text li {
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

.ai-answer-text strong {
  font-weight: 600;
  color: #1a202c;
}

.ai-answer-text em {
  font-style: italic;
  color: #4a5568;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .ai-answer-container {
    padding: 1rem;
    border-radius: 0.75rem;
  }

  .ai-answer-text .analysis-section {
    padding: 0.75rem 1rem;
    margin-bottom: 1rem;
  }

  .ai-answer-text .section-number {
    font-size: 1rem;
  }

  .ai-answer-text .machine-name,
  .ai-answer-text .metric-value {
    font-size: 0.85rem;
    padding: 0.2rem 0.6rem;
  }
}

/* Print styles */
@media print {
  .ai-answer-container {
    background: white !important;
    border: 1px solid #ccc !important;
    box-shadow: none !important;
  }

  .ai-answer-text .analysis-section {
    break-inside: avoid;
    box-shadow: none !important;
  }
}

.chart-container {
  position: relative;
  height: 20rem;
  width: 100%;
  background: #fafafa;
  border-radius: 0.75rem;
  padding: 1.25rem;
  border: 1px solid #e2e8f0;
  margin: 1rem 0;
}

.simple-bars {
  background: #fafafa;
  border-radius: 0.75rem;
  padding: 1.25rem;
  border: 1px solid #e2e8f0;
}

.chart-container canvas {
  max-height: 100%;
  max-width: 100%;
}
</style>
