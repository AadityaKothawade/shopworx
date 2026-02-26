<template>
  <v-container fluid class="py-0" style="height: calc(100vh - 56px);">
    <div class="stick py-1" style="height: 50px;">
      <div style="float: left; margin-bottom: 10px">
        <span v-if="machineList.length && !!calendarmachineValue" class="ml-2">
          {{ $t('general.machine') }}:
          <v-btn
            small
            color="normal"
            outlined
            class="text-none ml-2"
            @click="setCalendarMachineValue('')"
          >
            <v-icon small left>mdi-close</v-icon>
            <div class="text-truncate" style="max-width: 100px;">
              {{ machineList.filter((item) => item.id === calendarmachineValue)[0].name }}
            </div>
          </v-btn>
        </span>
        <span v-if="!!calendartypeValue" class="ml-2">
          {{ $t('maintenancetask.filter.type') }}:
          <v-btn
            small
            color="normal"
            outlined
            class="text-none ml-2 text-truncate"
            @click="setCalendarTypeValue('')"
          >
            <v-icon small left>mdi-close</v-icon>
            <div class="text-truncate" style="max-width: 100px">
              {{ calendartypeValue }}
            </div>
          </v-btn>
        </span>
        <span v-if="!!calendarstatusValue" class="ml-2">
          {{ $t('general.status') }}:
          <v-btn
            small
            color="normal"
            outlined
            class="text-none ml-2 text-truncate"
            @click="setCalendarStatusValue('')"
          >
            <v-icon small left>mdi-close</v-icon>
            <div class="text-truncate text-capitalize" style="max-width: 100px">
              {{ calendarstatusValue }}
            </div>
          </v-btn>
        </span>
      </div>
      <div style="float: right">
        <!-- <v-btn small color="primary" outlined class="text-none ml-2" @click="RefreshUI">
          <v-icon small left>mdi-refresh</v-icon>
          {{ $t('general.refresh') }}
        </v-btn> -->
        <v-btn small color="primary" outlined class="text-none ml-2" @click="toggleCalendarFilter">
          <v-icon small left>mdi-filter-variant</v-icon>
          {{ $t('general.filter') }}
        </v-btn>
      </div>
    </div>
    <v-divider></v-divider>
    <v-row class="fill-height mt-0" style="height: calc(100% - 50px);">
      <v-col class="py-1">
        <v-sheet height="64">
          <v-toolbar flat color="white">
            <v-btn
              outlined
              class="mr-4"
              color="grey darken-2"
              v-if="type === 'day'"
              @click="setToday"
            >
              {{ $t('maintenancetask.filter.today') }}
            </v-btn>
            <v-btn fab text small color="grey darken-2" @click="prev">
              <v-icon small>mdi-chevron-left</v-icon>
            </v-btn>
            <v-btn fab text small color="grey darken-2" @click="next">
              <v-icon small>mdi-chevron-right</v-icon>
            </v-btn>
            <v-toolbar-title v-if="$refs.calendar">
              {{ $refs.calendar.title }}
            </v-toolbar-title>
            <v-spacer></v-spacer>
            <v-menu bottom right>
              <template v-slot:activator="{ on, attrs }">
                <v-btn outlined color="grey darken-2" v-bind="attrs" v-on="on">
                  <span>{{ typeToLabel[type] }}</span>
                  <v-icon right>mdi-menu-down</v-icon>
                </v-btn>
              </template>
              <v-list>
                <v-list-item @click="type = 'day'">
                  <v-list-item-title>{{ $t('maintenancetask.filter.day') }}</v-list-item-title>
                </v-list-item>
                <v-list-item @click="type = 'month'">
                  <v-list-item-title>{{ $t('maintenancetask.filter.month') }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </v-toolbar>
        </v-sheet>
        <v-calendar
          ref="calendar"
          v-model="focus"
          color="accent"
          :events="tasks"
          :event-color="getEventColor"
          :type="type"
          @click:event="showEvent"
          @click:more="viewDay"
          @click:date="viewDay"
          @moved="updateTime"
        >
          <template #event="{ event }">
            <div>
              <strong>{{ event.machinename }}</strong>
              {{ event.planname }}
            </div>
          </template>
        </v-calendar>
      </v-col>
      <v-overlay :value="loading">
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-row>
    <task-calendar-filter />
  </v-container>
</template>
<script>
import { formatDate, monthStart, monthEnd } from '@shopworx/services/util/date.service';
import {
  mapActions, mapState, mapMutations, mapGetters,
} from 'vuex';
import TaskCalendarFilter from '../components/task/TaskCalendarFilter';

export default {
  components: { TaskCalendarFilter },
  name: 'TaskCalendar',
  data: () => ({
    focus: '',
    type: 'month',
    typeToLabel: {
      month: 'Month',
      day: 'Day',
    },
    selectedEvent: {},
    loading: false,
    selectedElement: null,
    selectedOpen: false,
    events: [],
    colors: {
      new: 'blue',
      assigned: 'orange',
      'in progress': 'red',
      completed: 'green',
    },
    names: ['Meeting', 'Holiday', 'PTO', 'Travel', 'Event', 'Birthday', 'Conference', 'Party'],
    status: ['new', 'assigned', 'in progress', 'completed'],
  }),
  async created() {
    this.loading = true;
    await this.getAssets();
    const currentMonth = formatDate(new Date(), 'yyyy-MM');
    this.setMonthValue(currentMonth);
    // this.getCalendarRecords(this.getQuery());
    // await this.getTaskOperatorList(`?query=operatorid=="${this.operator.id}"`);
    await this.getLineList();
    await this.getMachineList();
    await this.getSublineList();
    await this.getOperatorList();
    await this.getSolutionRecords();
    this.loading = false;
  },
  mounted() {
    this.$refs.calendar.checkChange();
  },
  computed: {
    ...mapGetters('maintenance', ['taskStatus']),
    ...mapState('maintenance', [
      'monthValue',
      'calendarstatusValue',
      'calendarmachineValue',
      'calendartypeValue',
      'assets',
      'calendartaskList',
      'planList',
      'machineList',
      'taskOperatorList',
    ]),
    ...mapState('auth', ['operator']),
    tasks() {
      /* const todo = this.calendartaskList.filter(
        (task) => this.taskOperatorList.filter((item) => item.taskid === task.id).length > 0,
      ); */
      return this.calendartaskList.map((item) => ({
        ...item,
        color: this.getTaskColor(item.status),
      }));
    },
  },
  methods: {
    ...mapMutations('maintenance', [
      'toggleCalendarFilter',
      'setAddTaskDialog',
      'setApply',
      'setPlanList',
      'setCalendarTypeValue',
      'setCalendarMachineValue',
      'setMonthValue',
      'setCalendarStatusValue',
    ]),
    ...mapActions('maintenance', [
      'getCalendarRecords',
      'getLineList',
      'getSublineList',
      'getMachineList',
      'getSolutionRecords',
      'deletePlan',
      'getOperatorList',
      'getAssets',
      'getTaskOperatorList',
    ]),
    getTaskColor(status) {
      return this.taskStatus(status).color;
    },
    viewDay({ date }) {
      this.focus = date;
      this.type = 'day';
    },
    getEventColor(event) {
      return event.color;
    },
    setToday() {
      this.focus = '';
    },
    prev() {
      this.$refs.calendar.prev();
    },
    next() {
      this.$refs.calendar.next();
    },
    showEvent({ nativeEvent, event }) {
      this.$router.push({ name: 'taskdetail', params: { id: event.id } });
      nativeEvent.stopPropagation();
    },
    async updateTime(date) {
      // prettier-ignore
      const isSameMonth = date.month === new Date(this.monthValue).getMonth()
      && date.year === new Date(this.monthValue).getFullYear;
      if (!isSameMonth) {
        this.setMonthValue(date.date.substring(0, 7));
        this.loading = true;
        await this.getCalendarRecords(this.getQuery());
        this.loading = false;
      }
    },
    getQuery() {
      const start = new Date(monthStart(new Date(this.monthValue))).getTime();
      const end = new Date(monthEnd(new Date(this.monthValue))).getTime();
      const completedTasks = `(acturalstarttime<${end}%26%26acturalendtime>=${start})`;
      const inProgressTasks = `(status=="in progress"%26%26acturalstarttime<${end})`;
      const newTasks = `(status=="new"%7C%7Cstatus=="assigned"%26%26planstarttime>=${start}%26%26planstarttime<${end})`;
      const or = '%7C%7C';
      let query = `?query=${completedTasks}${or}${inProgressTasks}${or}${newTasks}`;
      if (this.calendartypeValue) {
        query += `%26%26typeValue=="${this.calendartypeValue}"`;
      }
      if (this.calendarmachineValue) {
        query += `%26%26machineid=="${this.calendarmachineValue}"`;
      }
      if (this.calendarstatusValue) {
        query += `%26%26status=="${this.calendarstatusValue}"`;
      }
      return query;
    },

    async RefreshUI() {
      await this.getCalendarRecords(this.getQuery());
    },
  },
  watch: {
    calendartypeValue(val) {
      if (!val) {
        this.setCalendarTypeValue('');
        this.getCalendarRecords(this.getQuery());
      }
    },
    calendarmachineValue(val) {
      if (!val) {
        this.setCalendarMachineValue('');
        this.getCalendarRecords(this.getQuery());
      }
    },
    calendarstatusValue(val) {
      if (!val) {
        this.setCalendarStatusValue('');
        this.getCalendarRecords(this.getQuery());
      }
    },
    monthValue(val) {
      if (!val) {
        this.setMonthValue('');
      }
      this.getCalendarRecords(this.getQuery());
    },
  },
};
</script>
