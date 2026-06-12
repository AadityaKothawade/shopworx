const routes = [
  {
    path: 'indorama-machine-dashboard',
    component: () => import(/* webpackChunkName: "indorama-machine-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: false,
    },
    children: [
      {
        path: '',
        name: 'indoramaMachineDashboard',
        component: () => import(/* webpackChunkName: "indorama-machine-dashboard" */ './views/ShopfloorView.vue'),
      },
    ],
  },
];

export default routes;
