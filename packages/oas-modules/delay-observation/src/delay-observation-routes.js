const routes = [
  {
    path: 'delay-observation',
    component: () => import(/* webpackChunkName: "delay-observation" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'delayObservation',
        component: () => import(/* webpackChunkName: "delay-observation" */ './views/Plans.vue'),
      },
      {
        path: 'delay-entry/:id',
        name: 'delayEntry',
        component: () => import(/* webpackChunkName: "delay-observation" */ './views/OnHold.vue'),
      },
    ],
  },
];

export default routes;
