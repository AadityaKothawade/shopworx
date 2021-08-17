<template>
  <div class="top-right text-body-1">
    <p class="sub-tittle px-2">
      <span>{{ "Current Day Task" }}</span>
    </p>
    <ul>
      <li class="d-flex justify-space-around my-6">
        <div>TBM:</div>
        <div>
          <i class="mr-2">Planned</i>
          <span>{{
            taskprogress.find((item) => item.type === "Time Based Maintenance")
              .value.plan
          }}</span>
        </div>
        <div>
          <i class="mr-2">Completed</i>
          <span>{{
            taskprogress.find((item) => item.type === "Time Based Maintenance")
              .value.complete
          }}</span>
        </div>
        <div style="width: 60%">
          <v-progress-linear
            :value="
              taskprogress.find(
                (item) => item.type === 'Time Based Maintenance'
              ).value.plan
                ? Math.round(
                    (taskprogress.find(
                      (item) => item.type === 'Time Based Maintenance'
                    ).value.complete /
                      taskprogress.find(
                        (item) => item.type === 'Time Based Maintenance'
                      ).value.plan) *
                      100
                  )
                : 0
            "
            height="30"
            color="rgb(146,208,80)"
          >
            <span class="text-subtitle-1" style="color: #fff">
              Completed:&nbsp;&nbsp;&nbsp;
              {{
                taskprogress.find(
                  (item) => item.type === "Time Based Maintenance"
                ).value.plan
                  ? Math.round(
                      (taskprogress.find(
                        (item) => item.type === "Time Based Maintenance"
                      ).value.complete /
                        taskprogress.find(
                          (item) => item.type === "Time Based Maintenance"
                        ).value.plan) *
                        100
                    )
                  : 0
              }}%
            </span>
          </v-progress-linear>
        </div>
      </li>
      <li class="d-flex justify-space-around">
        <div>CBM:</div>
        <div>
          <i class="mr-2">Planned</i>
          <span>{{
            taskprogress.find(
              (item) => item.type === "Condition Based Maintenance"
            ).value.plan
          }}</span>
        </div>
        <div>
          <i class="mr-2">Completed</i>
          <span>{{
            taskprogress.find(
              (item) => item.type === "Condition Based Maintenance"
            ).value.complete
          }}</span>
        </div>
        <div style="width: 60%">
          <v-progress-linear
            :value="
              taskprogress.find(
                (item) => item.type === 'Condition Based Maintenance'
              ).value.plan
                ? Math.round(
                    (taskprogress.find(
                      (item) => item.type === 'Condition Based Maintenance'
                    ).value.complete /
                      taskprogress.find(
                        (item) => item.type === 'Condition Based Maintenance'
                      ).value.plan) *
                      100
                  )
                : 0
            "
            height="30"
            color="rgb(146,208,80)"
          >
            <span class="text-subtitle-1" style="color: #fff">
              Completed:&nbsp;&nbsp;&nbsp;
              {{
                taskprogress.find(
                  (item) => item.type === "Condition Based Maintenance"
                ).value.plan
                  ? Math.round(
                      (taskprogress.find(
                        (item) => item.type === "Condition Based Maintenance"
                      ).value.complete /
                        taskprogress.find(
                          (item) => item.type === "Condition Based Maintenance"
                        ).value.plan) *
                        100
                    )
                  : 0
              }}%
            </span>
          </v-progress-linear>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'RightTop',
  data() {
    return {};
  },
  computed: {
    ...mapState('maintenanceDashboard', ['reportData1']),
    taskprogress() {
      return this.reportData1.taskprogress;
    },
  },
};
</script>
<style lang="scss" scoped>
.top-right {
  height: 178px;
  li {
    line-height: 30px;
    i {
      display: inline-block;
    }
  }
}
</style>
