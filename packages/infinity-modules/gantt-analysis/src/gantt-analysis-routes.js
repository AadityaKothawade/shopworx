const routes = [
  {
    path: 'gantt-analysis',
    name: 'ganttAnalysis',
    component: () => import(/* webpackChunkName: "gantt-analysis" */ './views/GanttAnalysis.vue'),
  },
];

export default routes;
