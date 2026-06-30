<template>
  <div>
    <!-- Welcome Section -->
    <v-row>
      <v-col cols="12">
        <ResponsiveCard
          title="Welcome to Electricity Billing System"
          title-icon="mdi-lightning-bolt"
          subtitle="Manage your electricity billing with ease"
          :hover="true"
        >
          <v-row>
            <v-col cols="12" md="8">
              <p class="text-body-1 mb-4">
                This comprehensive billing system helps you manage electricity rates,
                calculate bills, and track billing history with integrated ShopWorx data.
              </p>

              <v-chip-group>
                <v-chip color="primary" small>
                  <v-icon left small>mdi-check</v-icon>
                  Rate Management
                </v-chip>
                <v-chip color="success" small>
                  <v-icon left small>mdi-check</v-icon>
                  Bill Calculation
                </v-chip>
                <v-chip color="info" small>
                  <v-icon left small>mdi-check</v-icon>
                  Variance Analysis
                </v-chip>
                <v-chip color="warning" small>
                  <v-icon left small>mdi-check</v-icon>
                  Export & Reports
                </v-chip>
              </v-chip-group>
            </v-col>

            <v-col cols="12" md="4" class="text-center">
              <v-avatar size="120" color="primary lighten-4">
                <v-icon size="60" color="primary">mdi-lightning-bolt</v-icon>
              </v-avatar>
            </v-col>
          </v-row>

          <template #cardActions>
            <v-btn
              color="primary"
              @click="$router.push('/billing-entry')"
            >
              <v-icon left>mdi-plus</v-icon>
              Create New Bill
            </v-btn>
            <v-btn
              color="secondary"
              text
              @click="$router.push('/billing-history')"
            >
              <v-icon left>mdi-history</v-icon>
              View History
            </v-btn>
          </template>
        </ResponsiveCard>
      </v-col>
    </v-row>

    <!-- Billing Type Tabs -->
    <v-row class="mt-4">
      <v-col cols="12">
        <v-tabs v-model="activeTab" background-color="transparent" color="primary">
          <v-tab>
            <v-icon left>mdi-lightning-bolt</v-icon>
            Electricity Billing
          </v-tab>
          <v-tab>
            <v-icon left>mdi-engine</v-icon>
            DG Billing
          </v-tab>
        </v-tabs>
      </v-col>
    </v-row>

    <!-- Quick Stats -->
    <v-row class="mt-4">
      <!-- Date Range Filter -->
      <v-col cols="12">
        <v-card outlined>
          <v-card-text class="py-2">
            <v-row align="center">
              <v-col cols="12" md="3">
                <v-select
                  v-model="selectedPeriod"
                  :items="periodOptions"
                  label="Time Period"
                  dense
                  outlined
                  hide-details
                  @change="updateDateRange"
                >
                  <template #prepend-inner>
                    <v-icon small>mdi-calendar-range</v-icon>
                  </template>
                </v-select>
              </v-col>
              <v-col cols="12" md="4">
                <v-menu
                  v-model="startDateMenu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="auto"
                >
                  <template #activator="{ on, attrs }">
                    <v-text-field
                      v-model="formattedStartDate"
                      label="From Date"
                      prepend-inner-icon="mdi-calendar"
                      dense
                      outlined
                      readonly
                      hide-details
                      v-bind="attrs"
                      v-on="on"
                    />
                  </template>
                  <v-date-picker
                    v-model="dateRange.start"
                    @input="startDateMenu = false; filterData()"
                  />
                </v-menu>
              </v-col>
              <v-col cols="12" md="4">
                <v-menu
                  v-model="endDateMenu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="auto"
                >
                  <template #activator="{ on, attrs }">
                    <v-text-field
                      v-model="formattedEndDate"
                      label="To Date"
                      prepend-inner-icon="mdi-calendar"
                      dense
                      outlined
                      readonly
                      hide-details
                      v-bind="attrs"
                      v-on="on"
                    />
                  </template>
                  <v-date-picker
                    v-model="dateRange.end"
                    @input="endDateMenu = false; filterData()"
                  />
                </v-menu>
              </v-col>
              <v-col cols="12" md="1">
                <v-btn
                  icon
                  color="primary"
                  @click="resetDateRange"
                  title="Reset to All Time"
                >
                  <v-icon>mdi-refresh</v-icon>
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <!-- Electricity Stats -->
      <template v-if="activeTab === 0">
        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="primary" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ filteredRecords.length }}</div>
                  <div class="text-subtitle-2">Electricity Records</div>
                  <div class="text-caption" v-if="dateRange.start || dateRange.end">
                    {{ getPeriodText() }}
                  </div>
                </div>
                <v-icon size="48" class="ml-4">mdi-receipt-text</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="success" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatLargeCurrency(filteredTotalAmount) }}</div>
                  <div class="text-subtitle-2">Total Calculated</div>
                  <div class="text-caption">{{ $formatNumber(filteredAverageUnitPrice, 2) }} {{ $currencySymbol }}/kWh avg</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-calculator</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="teal" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatLargeCurrency(filteredTotalManualBill) }}</div>
                  <div class="text-subtitle-2">Total Actual Bill</div>
                  <div class="text-caption">{{ $formatNumber(filteredAverageUnitPriceActualBill, 2) }} {{ $currencySymbol }}/kWh avg</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-receipt</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="purple" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatNumber(filteredCalculatedKwh) }}</div>
                  <div class="text-subtitle-2">Calculated kWh</div>
                  <div class="text-caption" v-if="shouldShowAverage()">{{ getAverageCalculatedKwh() }}</div>
                  <div class="text-caption" v-else>From system</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-calculator-variant</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="orange" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatNumber(filteredActualKwhFromBill) }}</div>
                  <div class="text-subtitle-2">Actual kWh from Bill</div>
                  <div class="text-caption" v-if="shouldShowAverage()">{{ getAverageActualKwh() }}</div>
                  <div class="text-caption" v-else>From utility bill</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-file-document</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </template>

      <!-- DG Stats -->
      <template v-if="activeTab === 1">
        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="orange" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ filteredDGRecords.length }}</div>
                  <div class="text-subtitle-2">DG Records</div>
                  <div class="text-caption" v-if="dateRange.start || dateRange.end">
                    {{ getPeriodText() }}
                  </div>
                </div>
                <v-icon size="48" class="ml-4">mdi-engine</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="deep-orange" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatNumber(filteredTotalDGConsumption) }}</div>
                  <div class="text-subtitle-2">Total DG kWh</div>
                  <div class="text-caption" v-if="shouldShowAverage()">{{ getDGAverageConsumption() }}</div>
                  <div class="text-caption" v-else>{{ filteredDGRecords.length }} records</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-lightning-bolt</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="4" lg="3" xl="2">
          <v-card color="brown" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatNumber(filteredTotalDieselConsumption) }}</div>
                  <div class="text-subtitle-2">Total Diesel</div>
                  <div class="text-caption">Litres</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-gas-station</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="6" lg="3" xl="2">
          <v-card color="indigo" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatNumber(filteredTotalRunHours) }}</div>
                  <div class="text-subtitle-2">Total Run Hours</div>
                  <div class="text-caption" v-if="shouldShowAverage()">{{ getDGAverageRunHours() }}</div>
                  <div class="text-caption" v-else>{{ filteredDGRecords.length }} records</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-clock-outline</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6" md="6" lg="3" xl="2">
          <v-card color="teal" dark>
            <v-card-text>
              <div class="d-flex align-center">
                <div class="flex-grow-1">
                  <div class="text-h4 font-weight-bold">{{ $formatNumber(filteredAverageEfficiency, 1) }}</div>
                  <div class="text-subtitle-2">Avg Efficiency</div>
                  <div class="text-caption">kWh/L</div>
                </div>
                <v-icon size="48" class="ml-4">mdi-speedometer</v-icon>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </template>
    </v-row>

    <!-- Recent Activity & Quick Actions -->
    <v-row class="mt-4">
      <!-- Recent Billing Records -->
      <v-col cols="12" md="8">
        <!-- Electricity Records -->
        <ResponsiveCard
          v-if="activeTab === 0"
          title="Recent Electricity Records"
          title-icon="mdi-history"
          :show-refresh="true"
          :refreshing="loading"
          @refresh="refreshData"
        >
          <LoadingState
            v-if="loading && !recentRecords.length"
            type="skeleton"
            skeleton-type="table-row@3"
          />

          <EmptyState
            v-else-if="!recentRecords.length"
            title="No Recent Records"
            message="No billing records found"
            icon="mdi-receipt-text-outline"
            icon-size="48"
            :show-create="true"
            primary-action-text="Create Bill"
            @primary-action="$router.push('/billing-entry')"
          />

          <v-simple-table v-else dense>
            <template #default>
              <thead>
                <tr>
                  <th>Period</th>
                  <th class="text-right">Calculated</th>
                  <th class="text-right">Actual Bill</th>
                  <th class="text-right">Consumption</th>
                  <th class="text-right">Actual kWh</th>
                  <th class="text-right">Variance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in recentRecords" :key="record.id || record._id">
                  <td>
                    <div class="text-subtitle-2">{{ formatBillingPeriod(record.billingPeriod) }}</div>
                    <div class="text-caption grey--text">{{ $formatDate(record.createdAt) }}</div>
                  </td>
                  <td class="text-right">
                    <div class="text-subtitle-2">{{ $formatLargeCurrency(record.calculatedCharges?.totalCalculated || 0) }}</div>
                    <div class="text-caption grey--text">{{ $currencySymbol }}</div>
                  </td>
                  <td class="text-right">
                    <div class="text-subtitle-2">{{ $formatLargeCurrency(record.actualBillAmount || 0) }}</div>
                    <div class="text-caption grey--text">{{ $currencySymbol }}</div>
                  </td>
                  <td class="text-right">
                    <div class="text-subtitle-2">{{ $formatNumber(record.consumptionData?.totalConsumption || 0) }}</div>
                    <div class="text-caption grey--text">kWh</div>
                  </td>
                  <td class="text-right">
                    <div class="text-subtitle-2">{{ $formatNumber(record.actualKwhFromBill || 0) }}</div>
                    <div class="text-caption grey--text">kWh</div>
                  </td>
                  <td class="text-right">
                    <v-chip
                      small
                      :color="getVarianceColor(record.variance, record.calculatedCharges?.totalCalculated)"
                      text-color="white"
                    >
                      {{ $formatLargeCurrency(Math.abs(record.variance || 0)) }}
                    </v-chip>
                  </td>
                  <td>
                    <v-chip
                      small
                      :color="getStatusColor(record.variance, record.calculatedCharges?.totalCalculated)"
                      text-color="white"
                    >
                      {{ getStatusText(record.variance, record.calculatedCharges?.totalCalculated) }}
                    </v-chip>
                  </td>
                </tr>
              </tbody>
            </template>
          </v-simple-table>

          <template #cardActions>
            <v-btn
              text
              color="primary"
              @click="$router.push('/billing-history')"
            >
              View All ({{ filteredRecords.length }})
              <v-icon right>mdi-arrow-right</v-icon>
            </v-btn>
          </template>
        </ResponsiveCard>

        <!-- DG Records -->
        <ResponsiveCard
          v-if="activeTab === 1"
          title="Recent DG Records"
          title-icon="mdi-engine"
          :show-refresh="true"
          :refreshing="dgLoading"
          @refresh="refreshDGData"
        >
          <LoadingState
            v-if="dgLoading && !recentDGRecords.length"
            type="skeleton"
            skeleton-type="table-row@3"
          />

          <EmptyState
            v-else-if="!recentDGRecords.length"
            title="No Recent DG Records"
            message="No DG billing records found"
            icon="mdi-engine-outline"
            icon-size="48"
            :show-create="true"
            primary-action-text="Create DG Bill"
            @primary-action="$router.push('/dg-billing-entry')"
          />

          <v-simple-table v-else dense>
            <template #default>
              <thead>
                <tr>
                  <th>Period</th>
                  <th class="text-right">DG kWh</th>
                  <th class="text-right">Diesel (L)</th>
                  <th class="text-right">Run Hours</th>
                  <th class="text-right">Efficiency</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in recentDGRecords" :key="record.id || record._id">
                  <td>
                    <div class="text-subtitle-2">{{ formatBillingPeriod(record.billingPeriod) }}</div>
                    <div class="text-caption grey--text">{{ $formatDate(record.createdAt) }}</div>
                  </td>
                  <td class="text-right">
                    <div class="text-subtitle-2">{{ $formatNumber(record.dgConsumptionData?.totalConsumption || 0) }}</div>
                    <div class="text-caption grey--text">kWh</div>
                  </td>
                  <td class="text-right">
                    <div class="text-subtitle-2">{{ $formatNumber(record.dieselConsumption || 0) }}</div>
                    <div class="text-caption grey--text">Litres</div>
                  </td>
                  <td class="text-right">
                    <div class="text-subtitle-2">{{ $formatNumber(record.runningHours || 0, 1) }}</div>
                    <div class="text-caption grey--text">Hours</div>
                  </td>
                  <td class="text-right">
                    <v-chip
                      small
                      :color="getEfficiencyColor(record.efficiencyMetrics?.kwhPerLitre || 0)"
                      text-color="white"
                    >
                      {{ $formatNumber(record.efficiencyMetrics?.kwhPerLitre || 0, 1) }} kWh/L
                    </v-chip>
                  </td>
                </tr>
              </tbody>
            </template>
          </v-simple-table>

          <template #cardActions>
            <v-btn
              text
              color="primary"
              @click="$router.push('/dg-billing-history')"
            >
              View All ({{ filteredDGRecords.length }})
              <v-icon right>mdi-arrow-right</v-icon>
            </v-btn>
          </template>
        </ResponsiveCard>
      </v-col>

      <!-- Quick Actions -->
      <v-col cols="12" md="4">
        <!-- Electricity Quick Actions -->
        <ResponsiveCard
          v-if="activeTab === 0"
          title="Electricity Actions"
          title-icon="mdi-lightning-bolt-outline"
        >
          <v-list>
            <v-list-item @click="$router.push('/billing-entry')">
              <v-list-item-icon>
                <v-icon color="primary">mdi-plus-circle</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Create New Bill</v-list-item-title>
                <v-list-item-subtitle>Start a new billing calculation</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="Create a new electricity bill by selecting a billing period and entering consumption data"
                  title="New Bill"
                  example="Select dates, retrieve consumption data, enter kVA demand"
                />
              </v-list-item-action>
            </v-list-item>

            <v-divider />

            <v-list-item @click="$router.push('/master-data')">
              <v-list-item-icon>
                <v-icon color="secondary">mdi-database-cog</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Manage Rates</v-list-item-title>
                <v-list-item-subtitle>Configure billing rates</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="Manage electricity billing rates including kWh charges, kVA charges, and regulatory fees"
                  title="Rate Management"
                  :example="`Set VAT rate to 18%, kWh rate to 150 ${$currencySymbol}/kWh`"
                />
              </v-list-item-action>
            </v-list-item>

            <v-divider />

            <v-list-item @click="$router.push('/billing-history')">
              <v-list-item-icon>
                <v-icon color="info">mdi-history</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>View History</v-list-item-title>
                <v-list-item-subtitle>Browse past billing records</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="View, search, and export historical billing records with detailed variance analysis"
                  title="Billing History"
                  example="Filter by date range, export to CSV, view bill details"
                />
              </v-list-item-action>
            </v-list-item>

            <v-divider />

            <v-list-item @click="exportAllData">
              <v-list-item-icon>
                <v-icon color="success">mdi-download</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Export Data</v-list-item-title>
                <v-list-item-subtitle>Download billing reports</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="Export all billing data to CSV format for external analysis or record keeping"
                  title="Data Export"
                  example="Download CSV with all billing records and calculations"
                />
              </v-list-item-action>
            </v-list-item>
          </v-list>
        </ResponsiveCard>

        <!-- DG Quick Actions -->
        <ResponsiveCard
          v-if="activeTab === 1"
          title="DG Actions"
          title-icon="mdi-engine-outline"
        >
          <v-list>
            <v-list-item @click="$router.push('/dg-billing-entry')">
              <v-list-item-icon>
                <v-icon color="orange">mdi-plus-circle</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Create DG Bill</v-list-item-title>
                <v-list-item-subtitle>Start a new DG billing record</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="Create a new DG billing record by entering consumption data, diesel usage, and running hours"
                  title="New DG Bill"
                  example="Enter DG kWh, diesel litres, running hours"
                />
              </v-list-item-action>
            </v-list-item>

            <v-divider />

            <v-list-item @click="$router.push('/dg-billing-history')">
              <v-list-item-icon>
                <v-icon color="deep-orange">mdi-history</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>DG History</v-list-item-title>
                <v-list-item-subtitle>Browse DG billing records</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="View, search, and export DG billing records with efficiency metrics"
                  title="DG History"
                  example="Filter by date range, view efficiency trends"
                />
              </v-list-item-action>
            </v-list-item>

            <v-divider />

            <v-list-item @click="exportDGData">
              <v-list-item-icon>
                <v-icon color="teal">mdi-download</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Export DG Data</v-list-item-title>
                <v-list-item-subtitle>Download DG reports</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="Export all DG billing data with efficiency metrics to CSV format"
                  title="DG Export"
                  example="Download CSV with DG consumption and efficiency data"
                />
              </v-list-item-action>
            </v-list-item>

            <v-divider />

            <v-list-item @click="showEfficiencyTrends">
              <v-list-item-icon>
                <v-icon color="brown">mdi-speedometer</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Efficiency Trends</v-list-item-title>
                <v-list-item-subtitle>Monitor DG performance</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <HelpTooltip
                  text="Track DG efficiency trends over time to optimize fuel consumption"
                  title="Efficiency Monitoring"
                  example="View kWh/L trends, identify performance issues"
                />
              </v-list-item-action>
            </v-list-item>
          </v-list>
        </ResponsiveCard>

        <!-- System Status -->
        <ResponsiveCard
          title="System Status"
          title-icon="mdi-monitor-dashboard"
          class="mt-4"
        >
          <v-list dense>
            <v-list-item>
              <v-list-item-icon>
                <v-icon :color="shopWorxStatus ? 'success' : 'error'">
                  {{ shopWorxStatus ? 'mdi-check-circle' : 'mdi-alert-circle' }}
                </v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>ShopWorx Integration</v-list-item-title>
                <v-list-item-subtitle>
                  {{ shopWorxStatus ? 'Connected' : 'Disconnected' }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>

            <v-list-item>
              <v-list-item-icon>
                <v-icon color="success">mdi-check-circle</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Data Storage</v-list-item-title>
                <v-list-item-subtitle>Local Storage Active</v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>

            <v-list-item>
              <v-list-item-icon>
                <v-icon color="success">mdi-check-circle</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Rate Configuration</v-list-item-title>
                <v-list-item-subtitle>{{ activeRates }} Active Rates</v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
          </v-list>

        </ResponsiveCard>
      </v-col>
    </v-row>

    <!-- Efficiency Trends Dialog -->
    <v-dialog v-model="efficiencyTrendsDialog.show" max-width="800">
      <v-card v-if="efficiencyTrendsDialog.trends">
        <v-card-title class="primary white--text">
          <v-icon left color="white">mdi-speedometer</v-icon>
          DG Efficiency Trends Analysis
        </v-card-title>

        <v-card-text class="pt-4">
          <!-- Summary Stats -->
          <v-row>
            <v-col cols="12" md="6">
              <v-card outlined>
                <v-card-text class="text-center">
                  <div class="text-h4 primary--text">{{ efficiencyTrendsDialog.trends.avgEfficiency }}</div>
                  <div class="text-subtitle-2">Average Efficiency (kWh/L)</div>
                </v-card-text>
              </v-card>
            </v-col>
            <v-col cols="12" md="6">
              <v-card outlined>
                <v-card-text class="text-center">
                  <div class="text-h4" :class="getTrendColor(efficiencyTrendsDialog.trends.trend)">
                    {{ getTrendIcon(efficiencyTrendsDialog.trends.trend) }}
                  </div>
                  <div class="text-subtitle-2">Trend: {{ getTrendText(efficiencyTrendsDialog.trends.trend) }}</div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <!-- Performance Range -->
          <v-row class="mt-2">
            <v-col cols="12" md="4">
              <v-card outlined color="success lighten-4">
                <v-card-text class="text-center">
                  <div class="text-h5 success--text">{{ efficiencyTrendsDialog.trends.bestEfficiency }}</div>
                  <div class="text-caption">Best Performance (kWh/L)</div>
                </v-card-text>
              </v-card>
            </v-col>
            <v-col cols="12" md="4">
              <v-card outlined color="info lighten-4">
                <v-card-text class="text-center">
                  <div class="text-h5 info--text">{{ efficiencyTrendsDialog.trends.latestEfficiency }}</div>
                  <div class="text-caption">Latest Performance (kWh/L)</div>
                </v-card-text>
              </v-card>
            </v-col>
            <v-col cols="12" md="4">
              <v-card outlined color="warning lighten-4">
                <v-card-text class="text-center">
                  <div class="text-h5 warning--text">{{ efficiencyTrendsDialog.trends.worstEfficiency }}</div>
                  <div class="text-caption">Worst Performance (kWh/L)</div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <!-- Recent Records -->
          <div class="mt-4">
            <div class="text-subtitle-1 mb-2">
              <v-icon left>mdi-history</v-icon>
              Recent Performance (Last 5 Records)
            </div>
            <v-simple-table dense>
              <template #default>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th class="text-right">DG kWh</th>
                    <th class="text-right">Diesel (L)</th>
                    <th class="text-right">Efficiency</th>
                    <th class="text-center">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="record in efficiencyTrendsDialog.trends.records" :key="record.id">
                    <td>{{ $formatDate(record.billingPeriod.startDate) }}</td>
                    <td class="text-right">{{ $formatNumber(record.dgConsumptionData.totalConsumption) }}</td>
                    <td class="text-right">{{ $formatNumber(record.dieselConsumption) }}</td>
                    <td class="text-right">
                      <strong>{{ $formatNumber(record.efficiencyMetrics.kwhPerLitre, 2) }}</strong>
                    </td>
                    <td class="text-center">
                      <v-chip
                        small
                        :color="getEfficiencyColor(record.efficiencyMetrics.kwhPerLitre)"
                        text-color="white"
                      >
                        {{ getEfficiencyRating(record.efficiencyMetrics.kwhPerLitre) }}
                      </v-chip>
                    </td>
                  </tr>
                </tbody>
              </template>
            </v-simple-table>
          </div>

          <!-- Industry Comparison -->
          <v-alert
            type="info"
            outlined
            class="mt-4"
          >
            <div class="text-subtitle-2 mb-1">Industry Standard Comparison</div>
            <div class="text-body-2">
              Industry Standard: 3.0 - 3.5 kWh/L |
              Your Average: {{ efficiencyTrendsDialog.trends.avgEfficiency }} kWh/L
              <span v-if="parseFloat(efficiencyTrendsDialog.trends.avgEfficiency) >= 3.0" class="success--text">
                ✓ Meeting Standards
              </span>
              <span v-else class="warning--text">
                ⚠ Below Standards
              </span>
            </div>
          </v-alert>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            color="primary"
            text
            @click="exportEfficiencyTrends"
          >
            <v-icon left>mdi-download</v-icon>
            Export Trends
          </v-btn>
          <v-btn
            color="secondary"
            text
            @click="efficiencyTrendsDialog.show = false"
          >
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Global Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="snackbar.timeout"
      top
      right
    >
      {{ snackbar.message }}
      <template #action="{ attrs }">
        <v-btn
          text
          v-bind="attrs"
          @click="snackbar.show = false"
        >
          Close
        </v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';
import ResponsiveCard from '../components/common/ResponsiveCard.vue';
import LoadingState from '../components/common/LoadingState.vue';
import EmptyState from '../components/common/LoadingState.vue';
import HelpTooltip from '../components/common/LoadingState.vue';

import { ExportService } from '../services/exportService';
import { DGExportService } from '../services/dgExportService';

export default {
  name: 'Dashboard',

  components: {
    ResponsiveCard,
    LoadingState,
    EmptyState,
    HelpTooltip,
  },

  data() {
    return {
      activeTab: 0, // 0 = Electricity, 1 = DG
      shopWorxStatus: true, // Mock status
      snackbar: {
        show: false,
        message: '',
        color: 'success',
        timeout: 5000,
      },
      efficiencyTrendsDialog: {
        show: false,
        trends: null,
      },
      // Date filtering
      selectedPeriod: 'last30',
      dateRange: {
        start: null,
        end: null,
      },
      startDateMenu: false,
      endDateMenu: false,
      periodOptions: [
        { text: 'Last 7 Days', value: 'last7' },
        { text: 'Last 30 Days', value: 'last30' },
        { text: 'Last 3 Months', value: 'last90' },
        { text: 'Last 6 Months', value: 'last180' },
        { text: 'This Year', value: 'thisYear' },
        { text: 'All Time', value: 'all' },
        { text: 'Custom Range', value: 'custom' },
      ],
    };
  },

  computed: {
    ...mapGetters('billing', ['allBillingRecords', 'loading']),
    ...mapGetters('dgBilling', {
      allDGBillingRecords: 'allDGBillingRecords',
      dgLoading: 'loading',
    }),

    billingRecords() {
      return this.allBillingRecords || [];
    },

    dgBillingRecords() {
      return this.allDGBillingRecords || [];
    },

    // Filtered records based on date range
    filteredRecords() {
      return this.filterRecordsByDate(this.billingRecords);
    },

    filteredDGRecords() {
      return this.filterRecordsByDate(this.dgBillingRecords);
    },

    // Recent records for display (limited to 10 for performance)
    recentRecords() {
      return this.filteredRecords
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);
    },

    recentDGRecords() {
      return this.filteredDGRecords
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);
    },

    // Filtered totals
    filteredTotalAmount() {
      return this.filteredRecords.reduce((sum, record) => sum + (record.calculatedCharges?.totalCalculated || 0), 0);
    },

    filteredTotalConsumption() {
      return this.filteredRecords.reduce((sum, record) => sum + (record.consumptionData?.totalConsumption || 0), 0);
    },

    filteredTotalManualBill() {
      return this.filteredRecords.reduce((sum, record) => sum + (record.actualBillAmount || 0), 0);
    },

    filteredTotalDGConsumption() {
      return this.filteredDGRecords.reduce((sum, record) => sum + (record.dgConsumptionData?.totalConsumption || 0), 0);
    },

    filteredTotalDieselConsumption() {
      return this.filteredDGRecords.reduce((sum, record) => sum + (record.dieselConsumption || 0), 0);
    },

    filteredTotalRunHours() {
      return this.filteredDGRecords.reduce((sum, record) => sum + (record.runningHours || 0), 0);
    },

    filteredAverageEfficiency() {
      if (this.filteredDGRecords.length === 0) return 0;
      const totalEfficiency = this.filteredDGRecords.reduce((sum, record) => sum + (record.efficiencyMetrics?.kwhPerLitre || 0), 0);
      return totalEfficiency / this.filteredDGRecords.length;
    },

    // Average unit price for electricity (total amount / total consumption)
    filteredAverageUnitPrice() {
      if (this.filteredTotalConsumption === 0) return 0;
      return this.filteredTotalAmount / this.filteredTotalConsumption;
    },

    filteredAverageUnitPriceActualBill() {
      if (this.filteredActualKwhFromBill === 0) return 0;
      return this.filteredTotalManualBill / this.filteredActualKwhFromBill;
    },

    // Calculated kWh (from system consumption data)
    filteredCalculatedKwh() {
      return this.filteredRecords.reduce((sum, record) => sum + (record.consumptionData?.totalConsumption || 0), 0);
    },

    // Actual kWh from Bill (from physical utility bills)
    filteredActualKwhFromBill() {
      return this.filteredRecords.reduce((sum, record) => sum + (record.actualKwhFromBill || 0), 0);
    },

    // Legacy computed properties for backward compatibility
    totalRecords() {
      return this.billingRecords.length;
    },

    totalDGRecords() {
      return this.dgBillingRecords.length;
    },

    totalAmount() {
      return this.billingRecords.reduce((sum, record) => sum + (record.calculatedCharges?.totalCalculated || 0), 0);
    },

    totalConsumption() {
      return this.billingRecords.reduce((sum, record) => sum + (record.consumptionData?.totalConsumption || 0), 0);
    },

    totalDGConsumption() {
      return this.dgBillingRecords.reduce((sum, record) => sum + (record.dgConsumptionData?.totalConsumption || 0), 0);
    },

    totalDieselConsumption() {
      return this.dgBillingRecords.reduce((sum, record) => sum + (record.dieselConsumption || 0), 0);
    },

    totalRunHours() {
      return this.dgBillingRecords.reduce((sum, record) => sum + (record.runningHours || 0), 0);
    },

    averageEfficiency() {
      if (this.dgBillingRecords.length === 0) return 0;
      const totalEfficiency = this.dgBillingRecords.reduce((sum, record) => sum + (record.efficiencyMetrics?.kwhPerLitre || 0), 0);
      return totalEfficiency / this.dgBillingRecords.length;
    },

    activeRates() {
      // This would come from rate master store
      return 6; // Mock value
    },

    // Date formatting (using configuration)
    formattedStartDate() {
      return this.dateRange.start ? this.$formatDate(this.dateRange.start) : '';
    },

    formattedEndDate() {
      return this.dateRange.end ? this.$formatDate(this.dateRange.end) : '';
    },
  },

  async created() {
    await this.refreshData();
    await this.refreshDGData();
    // Set default date range to last 30 days
    this.updateDateRange();
  },

  methods: {
    ...mapActions('billing', ['fetchBillingRecords']),
    ...mapActions('dgBilling', {
      fetchDGBillingRecords: 'fetchDGBillingRecords',
    }),

    async refreshData() {
      try {
        await this.fetchBillingRecords();
      } catch (error) {
        console.error('Error refreshing data:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to refresh dashboard data',
        });
      }
    },

    async refreshDGData() {
      try {
        await this.fetchDGBillingRecords();
      } catch (error) {
        console.error('Error refreshing DG data:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to refresh DG dashboard data',
        });
      }
    },

    async exportAllData() {
      try {
        if (this.billingRecords.length === 0) {
          this.showMessage({
            type: 'warning',
            message: 'No data to export',
          });
          return;
        }

        const filename = `billing_export_${new Date().toISOString().split('T')[0]}.csv`;
        ExportService.exportToCSV(this.billingRecords, filename);

        this.showMessage({
          type: 'success',
          message: `Exported ${this.billingRecords.length} records successfully`,
        });
      } catch (error) {
        console.error('Error exporting data:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to export data',
        });
      }
    },

    async exportDGData() {
      try {
        if (this.dgBillingRecords.length === 0) {
          this.showMessage({
            type: 'warning',
            message: 'No DG data to export',
          });
          return;
        }

        const filename = `dg_billing_export_${new Date().toISOString().split('T')[0]}.csv`;
        DGExportService.exportDGRecordsToCSV(this.dgBillingRecords, filename);

        this.showMessage({
          type: 'success',
          message: `Exported ${this.dgBillingRecords.length} DG records successfully`,
        });
      } catch (error) {
        console.error('Error exporting DG data:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to export DG data',
        });
      }
    },

    showEfficiencyTrends() {
      try {
        if (this.dgBillingRecords.length === 0) {
          this.showMessage({
            type: 'warning',
            message: 'No DG data available for efficiency analysis',
          });
          return;
        }

        // Calculate efficiency trends
        const trends = this.calculateEfficiencyTrends();

        // For now, show a summary dialog with efficiency trends
        // In the future, this could navigate to a dedicated trends page
        this.showEfficiencyTrendsDialog(trends);
      } catch (error) {
        console.error('Error calculating efficiency trends:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to calculate efficiency trends',
        });
      }
    },

    calculateEfficiencyTrends() {
      // Sort records by date
      const sortedRecords = this.dgBillingRecords
        .slice()
        .sort((a, b) => new Date(a.billingPeriod.startDate) - new Date(b.billingPeriod.startDate));

      // Calculate trends
      const efficiencies = sortedRecords.map((record) => record.efficiencyMetrics.kwhPerLitre);
      const avgEfficiency = efficiencies.reduce((sum, eff) => sum + eff, 0) / efficiencies.length;

      // Find best and worst efficiency
      const bestEfficiency = Math.max(...efficiencies);
      const worstEfficiency = Math.min(...efficiencies);

      // Calculate trend (simple linear trend)
      let trend = 'stable';
      if (efficiencies.length >= 3) {
        const recent = efficiencies.slice(-3).reduce((sum, eff) => sum + eff, 0) / 3;
        const older = efficiencies.slice(0, 3).reduce((sum, eff) => sum + eff, 0) / 3;

        if (recent > older + 0.2) trend = 'improving';
        else if (recent < older - 0.2) trend = 'declining';
      }

      return {
        totalRecords: sortedRecords.length,
        avgEfficiency: avgEfficiency.toFixed(2),
        bestEfficiency: bestEfficiency.toFixed(2),
        worstEfficiency: worstEfficiency.toFixed(2),
        trend,
        latestEfficiency: efficiencies[efficiencies.length - 1]?.toFixed(2) || '0',
        records: sortedRecords.slice(-5), // Last 5 records for display
      };
    },

    showEfficiencyTrendsDialog(trends) {
      // Show the trends in a proper dialog
      this.efficiencyTrendsDialog.trends = trends;
      this.efficiencyTrendsDialog.show = true;

      this.showMessage({
        type: 'info',
        message: `Efficiency analysis complete: ${this.getTrendText(trends.trend)} trend detected`,
      });
    },

    getTrendIcon(trend) {
      switch (trend) {
        case 'improving': return '📈';
        case 'declining': return '📉';
        default: return '➡️';
      }
    },

    getTrendText(trend) {
      switch (trend) {
        case 'improving': return 'Improving';
        case 'declining': return 'Declining';
        default: return 'Stable';
      }
    },

    getTrendColor(trend) {
      switch (trend) {
        case 'improving': return 'success--text';
        case 'declining': return 'error--text';
        default: return 'info--text';
      }
    },

    getEfficiencyRating(efficiency) {
      if (efficiency > 3.5) return 'Excellent';
      if (efficiency >= 3.0) return 'Good';
      if (efficiency >= 2.5) return 'Average';
      return 'Poor';
    },

    async exportEfficiencyTrends() {
      try {
        if (!this.efficiencyTrendsDialog.trends) return;

        const { trends } = this.efficiencyTrendsDialog;
        const filename = `dg_efficiency_trends_${new Date().toISOString().split('T')[0]}.csv`;

        // Create CSV data for trends
        const csvData = [
          ['DG Efficiency Trends Report'],
          ['Generated on', new Date().toLocaleString()],
          [''],
          ['SUMMARY'],
          ['Total Records', trends.totalRecords],
          ['Average Efficiency (kWh/L)', trends.avgEfficiency],
          ['Best Performance (kWh/L)', trends.bestEfficiency],
          ['Worst Performance (kWh/L)', trends.worstEfficiency],
          ['Latest Performance (kWh/L)', trends.latestEfficiency],
          ['Trend', this.getTrendText(trends.trend)],
          [''],
          ['RECENT PERFORMANCE'],
          ['Date', 'DG Generation (kWh)', 'Diesel Consumption (L)', 'Efficiency (kWh/L)', 'Rating'],
          ...trends.records.map((record) => [
            this.$formatDate(record.billingPeriod.startDate),
            record.dgConsumptionData.totalConsumption,
            record.dieselConsumption,
            record.efficiencyMetrics.kwhPerLitre.toFixed(2),
            this.getEfficiencyRating(record.efficiencyMetrics.kwhPerLitre),
          ]),
        ];

        // Convert to CSV and download
        const csvContent = csvData.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');

        if (link.download !== undefined) {
          const url = URL.createObjectURL(blob);
          link.setAttribute('href', url);
          link.setAttribute('download', filename);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }

        this.showMessage({
          type: 'success',
          message: 'Efficiency trends exported successfully',
        });
      } catch (error) {
        console.error('Error exporting efficiency trends:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to export efficiency trends',
        });
      }
    },

    // Date filtering methods
    updateDateRange() {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      switch (this.selectedPeriod) {
        case 'last7':
          this.dateRange.start = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          this.dateRange.end = today.toISOString().split('T')[0];
          break;
        case 'last30':
          this.dateRange.start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          this.dateRange.end = today.toISOString().split('T')[0];
          break;
        case 'last90':
          this.dateRange.start = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          this.dateRange.end = today.toISOString().split('T')[0];
          break;
        case 'last180':
          this.dateRange.start = new Date(today.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          this.dateRange.end = today.toISOString().split('T')[0];
          break;
        case 'thisYear':
          this.dateRange.start = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
          this.dateRange.end = today.toISOString().split('T')[0];
          break;
        case 'all':
          this.dateRange.start = null;
          this.dateRange.end = null;
          break;
        case 'custom':
          // Keep existing dates or set to null
          break;
      }

      // Trigger reactivity for filtered data
      this.filterData();
    },

    resetDateRange() {
      this.selectedPeriod = 'all';
      this.dateRange.start = null;
      this.dateRange.end = null;
      this.filterData();
    },

    filterData() {
      // Force reactivity by updating a reactive property
      // This ensures computed properties recalculate when dates change
      this.$forceUpdate();
    },

    filterRecordsByDate(records) {
      if (!this.dateRange.start && !this.dateRange.end) {
        return records;
      }

      return records.filter((record) => {
        // Use billingPeriod.startDate as primary filter field, fallback to createdAt
        let recordDate;
        if (record.billingPeriod && record.billingPeriod.startDate) {
          recordDate = new Date(record.billingPeriod.startDate);
        } else if (record.createdAt) {
          recordDate = new Date(record.createdAt);
        } else {
          return true; // Include records without dates
        }

        // Normalize dates to avoid timezone issues
        const normalizeDate = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

        const normalizedRecordDate = normalizeDate(recordDate);

        if (this.dateRange.start) {
          const startDate = normalizeDate(new Date(this.dateRange.start));
          if (normalizedRecordDate < startDate) return false;
        }

        if (this.dateRange.end) {
          const endDate = normalizeDate(new Date(this.dateRange.end));
          if (normalizedRecordDate > endDate) return false;
        }

        return true;
      });
    },

    getPeriodText() {
      if (!this.dateRange.start && !this.dateRange.end) return 'All Time';
      if (this.dateRange.start && this.dateRange.end) {
        return `${this.$formatDate(this.dateRange.start)} - ${this.$formatDate(this.dateRange.end)}`;
      }
      if (this.dateRange.start) return `From ${this.$formatDate(this.dateRange.start)}`;
      if (this.dateRange.end) return `Until ${this.$formatDate(this.dateRange.end)}`;
      return '';
    },

    getAverageConsumption() {
      if (this.filteredRecords.length === 0) return '0 kWh/month';
      const monthsSpan = this.getMonthsSpan();
      const average = this.filteredTotalConsumption / monthsSpan;
      return `${this.$formatNumber(average)} kWh/month`;
    },

    getAverageCalculatedKwh() {
      if (this.filteredRecords.length === 0) return '0 kWh/month';
      const monthsSpan = this.getMonthsSpan();
      const average = this.filteredCalculatedKwh / monthsSpan;
      return `${this.$formatNumber(average)} kWh/month`;
    },

    getAverageActualKwh() {
      if (this.filteredRecords.length === 0) return '0 kWh/month';
      const monthsSpan = this.getMonthsSpan();
      const average = this.filteredActualKwhFromBill / monthsSpan;
      return `${this.$formatNumber(average)} kWh/month`;
    },

    getDGAverageConsumption() {
      if (this.filteredDGRecords.length === 0) return '0 kWh/month';
      const monthsSpan = this.getMonthsSpan();
      const average = this.filteredTotalDGConsumption / monthsSpan;
      return `${this.$formatNumber(average)} kWh/month`;
    },

    getDGAverageRunHours() {
      if (this.filteredDGRecords.length === 0) return '0 hrs/month';
      const monthsSpan = this.getMonthsSpan();
      const average = this.filteredTotalRunHours / monthsSpan;
      return `${this.$formatNumber(average)} hrs/month`;
    },

    shouldShowAverage() {
      // Only show average if we have a meaningful date range (more than 7 days)
      if (!this.dateRange.start || !this.dateRange.end) return false;
      const start = new Date(this.dateRange.start);
      const end = new Date(this.dateRange.end);
      const days = Math.floor((end - start) / (1000 * 60 * 60 * 24));
      return days > 7;
    },

    getMonthsSpan() {
      if (!this.dateRange.start || !this.dateRange.end) return 1;
      const start = new Date(this.dateRange.start);
      const end = new Date(this.dateRange.end);

      // Calculate months difference
      const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());

      // If less than a month, calculate based on days
      if (months === 0) {
        const days = Math.floor((end - start) / (1000 * 60 * 60 * 24));
        return Math.max(0.1, days / 30); // Minimum 0.1 month to avoid division by zero
      }

      return Math.max(1, months);
    },

    getVarianceStats() {
      if (this.filteredRecords.length === 0) return 'No data';
      const goodVariance = this.filteredRecords.filter((record) => {
        const variance = Math.abs(record.variance || 0);
        const calculated = record.calculatedCharges?.totalCalculated || 1;
        return (variance / calculated * 100) <= 5;
      }).length;
      const percentage = Math.round((goodVariance / this.filteredRecords.length) * 100);
      return `${percentage}% good variance`;
    },

    getVarianceColor(variance, calculatedAmount) {
      if (!calculatedAmount || calculatedAmount === 0) return 'grey';
      const percentage = Math.abs((variance || 0) / calculatedAmount * 100);
      if (percentage < 1) return 'success';
      if (percentage <= 5) return 'warning';
      return 'error';
    },

    getStatusColor(variance, calculatedAmount) {
      return this.getVarianceColor(variance, calculatedAmount);
    },

    getStatusText(variance, calculatedAmount) {
      if (!calculatedAmount || calculatedAmount === 0) return 'Unknown';
      const percentage = Math.abs((variance || 0) / calculatedAmount * 100);
      if (percentage < 1) return 'Excellent';
      if (percentage <= 5) return 'Good';
      return 'Review';
    },

    getEfficiencyColor(efficiency) {
      if (!efficiency) return 'grey';
      if (efficiency >= 3.5) return 'success';
      if (efficiency >= 3.0) return 'info';
      if (efficiency >= 2.5) return 'warning';
      return 'error';
    },

    showMessage({ type, message }) {
      this.snackbar = {
        show: true,
        message,
        color: type === 'error' ? 'error' : type === 'warning' ? 'warning' : type === 'info' ? 'info' : 'success',
        timeout: type === 'error' ? 8000 : 5000,
      };
    },

    formatBillingPeriod(period) {
      if (!period || !period.startDate || !period.endDate) return 'N/A';
      const start = this.$formatDate(period.startDate, { month: 'short', day: 'numeric' });
      const end = this.$formatDate(period.endDate, { month: 'short', day: 'numeric' });
      return `${start} - ${end}`;
    },
  },
};
</script>
