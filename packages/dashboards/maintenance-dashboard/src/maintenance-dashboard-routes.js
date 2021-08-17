const routes = [
  {
    path: 'maintenance-dashboard',
    component: () => import(/* webpackChunkName: "maintenance-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'maintenanceDashboard',
        component: () => import(/* webpackChunkName: "maintenance-dashboard" */ './views/MaintenanceOverview.vue'),
      },
    ],
  },
];

export default routes;
