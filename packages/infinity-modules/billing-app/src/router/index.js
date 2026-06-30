import Vue from 'vue';
import VueRouter from 'vue-router';
import Dashboard from '../views/Dashboard.vue';

Vue.use(VueRouter);

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: {
      title: 'Dashboard',
      description: 'Overview of billing system activity',
    },
  },
  {
    path: '/master-data',
    name: 'MasterData',
    component: () => import('../views/MasterData.vue'),
    meta: {
      title: 'Master Data',
      description: 'Manage billing rates and configuration',
    },
    children: [
      {
        path: '',
        name: 'RateList',
        component: () => import('../components/rates/RateList.vue'),
        meta: {
          title: 'Rate Management',
          description: 'Manage electricity billing rates',
        },
      },
      {
        path: 'rates/new',
        name: 'RateCreate',
        component: () => import('../components/rates/RateForm.vue'),
        meta: {
          title: 'Create New Rate',
          description: 'Create a new electricity billing rate',
        },
      },
      {
        path: 'rates/:id/edit',
        name: 'RateEdit',
        component: () => import('../components/rates/RateForm.vue'),
        props: true,
        meta: {
          title: 'Edit Rate',
          description: 'Edit existing electricity billing rate',
        },
      },
    ],
  },
  {
    path: '/billing-entry',
    name: 'BillingEntry',
    component: () => import('../views/BillingEntry.vue'),
    meta: {
      title: 'Electricity Billing Entry',
      description: 'Create and calculate new electricity bills',
    },
  },
  {
    path: '/billing-history',
    name: 'BillingHistory',
    component: () => import('../views/BillingHistory.vue'),
    meta: {
      title: 'Electricity Billing History',
      description: 'View and manage electricity billing records',
    },
    children: [
      {
        path: '',
        name: 'BillingList',
        component: () => import('../components/billing/BillingList.vue'),
        meta: {
          title: 'Electricity Billing Records',
          description: 'List of all electricity billing records',
        },
      },
      {
        path: ':id',
        name: 'BillingDetail',
        component: () => import('../components/billing/BillingDetail.vue'),
        props: true,
        meta: {
          title: 'Electricity Billing Record Details',
          description: 'Detailed view of electricity billing record',
        },
      },
      {
        path: ':id/edit',
        name: 'BillingEdit',
        component: () => import('../views/BillingEdit.vue'),
        props: true,
        meta: {
          title: 'Edit Billing Record',
          description: 'Edit existing electricity billing record',
        },
      },
    ],
  },
  {
    path: '/dg-billing-entry',
    name: 'DGBillingEntry',
    component: () => import('../views/DGBillingEntry.vue'),
    meta: {
      title: 'DG Billing Entry',
      description: 'Create and calculate new diesel generator billing records',
    },
  },
  {
    path: '/dg-billing-history',
    name: 'DGBillingHistory',
    component: () => import('../views/DGBillingHistory.vue'),
    meta: {
      title: 'DG Billing History',
      description: 'View and manage diesel generator billing records',
    },
    children: [
      {
        path: '',
        name: 'DGBillingList',
        component: () => import('../components/dg/DGBillingList.vue'),
        meta: {
          title: 'DG Billing Records',
          description: 'List of all diesel generator billing records',
        },
      },
      {
        path: ':id',
        name: 'DGBillingDetail',
        component: () => import('../components/dg/DGBillingDetail.vue'),
        props: true,
        meta: {
          title: 'DG Billing Record Details',
          description: 'Detailed view of diesel generator billing record',
        },
      },
      {
        path: ':id/edit',
        name: 'DGBillingEdit',
        component: () => import('../views/DGBillingEdit.vue'),
        props: true,
        meta: {
          title: 'Edit DG Billing Record',
          description: 'Edit existing DG billing record',
        },
      },
    ],
  },
];

const router = new VueRouter({
  mode: 'hash', // Use hash mode for reliable subdirectory deployment (e.g., /electricity-billing/dist/)
  base: process.env.BASE_URL || '/',
  routes,
});

// Navigation guard to update page title
router.beforeEach((to, from, next) => {
  // Update document title based on route meta
  if (to.meta && to.meta.title) {
    document.title = `${to.meta.title} - Billing Management System`;
  } else {
    document.title = 'Billing Management System';
  }
  next();
});

export default router;
