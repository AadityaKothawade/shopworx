const routes = [
  {
    path: 'smg-maintenance-task',
    component: () => import(/* webpackChunkName: "smg-maintenance-task" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'smgMaintenanceTask',
        component: () => import(/* webpackChunkName: "smg-maintenance-task" */ './views/MaintenanceTask.vue'),
      },
      {
        path: 'task/:type',
        name: 'addSmgMaintenanceTask',
        component: () => import(/* webpackChunkName: "smg-maintenance-task" */ './views/AddMaintenanceTask.vue'),
        props: true,
      },
      {
        path: 'task/:id',
        name: 'smgMaintenanceTaskDetails',
        component: () => import(/* webpackChunkName: "smg-maintenance-task" */ './views/MaintenanceTaskDetails.vue'),
        props: true,
      },
    ],
  },
];

export default routes;
