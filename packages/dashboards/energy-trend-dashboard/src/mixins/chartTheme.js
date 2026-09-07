/**
 * Chart Theme Mixin
 * Provides theme-aware Highcharts configuration
 */

export default {
  computed: {
    /**
     * Get theme-aware chart colors
     */
    chartThemeColors() {
      return this.$vuetify.theme.dark ? {
        backgroundColor: 'transparent',
        textColor: '#ffffff',
        gridLineColor: 'transparent',
        axisLineColor: 'rgba(255, 255, 255, 0.28)',
        tickColor: 'rgba(255, 255, 255, 0.28)',
        labelColor: '#ffffff',
      } : {
        backgroundColor: 'transparent',
        textColor: '#333333',
        gridLineColor: 'transparent',
        axisLineColor: 'rgba(0, 0, 0, 0.24)',
        tickColor: 'rgba(0, 0, 0, 0.24)',
        labelColor: '#666666',
      };
    },

    /**
     * Get base chart options with theme
     */
    baseChartOptions() {
      const colors = this.chartThemeColors;

      return {
        chart: {
          backgroundColor: colors.backgroundColor,
          style: {
            fontFamily: 'inherit',
          },
        },
        title: {
          style: {
            color: colors.textColor,
            fontSize: '16px',
            fontWeight: '600',
          },
        },
        subtitle: {
          style: {
            color: colors.labelColor,
            fontSize: '12px',
          },
        },
        xAxis: {
          labels: {
            style: {
              color: colors.labelColor,
              fontSize: '11px',
            },
          },
          lineColor: colors.axisLineColor,
          tickColor: colors.tickColor,
          gridLineColor: colors.gridLineColor,
          gridLineWidth: 0,
        },
        yAxis: {
          labels: {
            style: {
              color: colors.labelColor,
              fontSize: '11px',
            },
          },
          gridLineColor: colors.gridLineColor,
          gridLineWidth: 0,
          lineColor: colors.axisLineColor,
          tickColor: colors.tickColor,
          title: {
            style: {
              color: colors.textColor,
              fontSize: '12px',
            },
          },
          stackLabels: {
            style: {
              color: colors.textColor,
            },
          },
        },
        legend: {
          itemStyle: {
            color: colors.textColor,
            fontSize: '12px',
          },
          itemHoverStyle: {
            color: colors.textColor,
          },
        },
        tooltip: {
          backgroundColor: this.$vuetify.theme.dark ? '#1E1E1E' : '#ffffff',
          borderColor: colors.gridLineColor,
          borderRadius: 8,
          borderWidth: 1,
          shadow: false,
          style: {
            color: colors.textColor,
            fontSize: '12px',
            fontWeight: '500',
          },
        },
        plotOptions: {
          series: {
            dataLabels: {
              style: {
                color: colors.textColor,
                fontSize: '10px',
                textOutline: 'none',
              },
            },
          },
        },
        credits: {
          enabled: false,
        },
      };
    },
  },

  mounted() {
    this._chartThemeResizeHandler = () => {
      this.$nextTick(() => {
        this._reflowAllCharts();
      });
    };
    window.addEventListener('resize', this._chartThemeResizeHandler);

    // Also handle fullscreen change events
    this._fullscreenHandler = () => {
      setTimeout(() => {
        this._reflowAllCharts();
      }, 100);
    };
    document.addEventListener('fullscreenchange', this._fullscreenHandler);
    document.addEventListener('webkitfullscreenchange', this._fullscreenHandler);
  },

  beforeDestroy() {
    if (this._chartThemeResizeHandler) {
      window.removeEventListener('resize', this._chartThemeResizeHandler);
    }
    if (this._fullscreenHandler) {
      document.removeEventListener('fullscreenchange', this._fullscreenHandler);
      document.removeEventListener('webkitfullscreenchange', this._fullscreenHandler);
    }
  },

  watch: {
    /**
     * Watch for theme changes and update chart
     */
    '$vuetify.theme.dark': {
      handler() {
        // Force chart re-render when theme changes
        this.$nextTick(() => {
          this._reflowAllCharts();
        });
      },
    },
  },

  methods: {
    /**
     * Merge chart options with theme
     */
    mergeWithTheme(chartOptions) {
      return this.deepMerge(this.baseChartOptions, chartOptions);
    },

    /**
     * Deep merge objects
     */
    deepMerge(target, source) {
      const result = { ...target };

      Object.keys(source).forEach((key) => {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
          result[key] = this.deepMerge(result[key] || {}, source[key]);
        } else {
          result[key] = source[key];
        }
      });

      return result;
    },

    /**
     * Reflow all Highcharts instances within this component
     */
    _reflowAllCharts() {
      // Try direct ref first
      if (this.$refs.chart && this.$refs.chart.chart) {
        this.$refs.chart.chart.reflow();
      }
      // Walk all child components for any highcharts instances
      const reflowChildren = (children) => {
        children.forEach((child) => {
          if (child.chart && typeof child.chart.reflow === 'function') {
            child.chart.reflow();
          }
          if (child.$children && child.$children.length) {
            reflowChildren(child.$children);
          }
        });
      };
      if (this.$children && this.$children.length) {
        reflowChildren(this.$children);
      }
    },
  },
};
