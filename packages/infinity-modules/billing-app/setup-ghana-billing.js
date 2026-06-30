/**
 * Ghana Billing Setup Script
 * Run this script to set up cost categories and rates for Ghana billing
 */

const axios = require('axios');

// Configuration - Update these values for your environment
const API_BASE_URL = 'http://10.201.10.131'; // Your API server URL
const CUSTOMER_ID = 13;
const USER_ID = 13;
const SITE_NAME = 'ghana';

// Ghana Cost Categories
const costCategories = [
  {
    category_code: 'KWH_FIXED_CHARGE',
    category_name: 'kWh Fixed Charge',
    description: 'Units × Price',
    is_base_charge: true,
    is_percentage_based: false,
    calculation_order: 1,
    is_active: true,
    created_by: 'admin',
    siteName: SITE_NAME,
  },
  {
    category_code: 'SERVICE_CHARGE',
    category_name: 'Service Charge',
    description: 'Daily service charge × Number of days',
    is_base_charge: true,
    is_percentage_based: false,
    calculation_order: 2,
    is_active: true,
    created_by: 'admin',
    siteName: SITE_NAME,
  },
  {
    category_code: 'NATIONAL_ELECTRIFICATION',
    category_name: 'National Electrification',
    description: '2% on kWh charges',
    is_base_charge: false,
    is_percentage_based: true,
    percentage_applies_to: ['KWH_FIXED_CHARGE'],
    calculation_order: 3,
    is_active: true,
    created_by: 'admin',
    siteName: SITE_NAME,
  },
  {
    category_code: 'STREET_LIGHT',
    category_name: 'Street Light',
    description: '3% on kWh charges',
    is_base_charge: false,
    is_percentage_based: true,
    percentage_applies_to: ['KWH_FIXED_CHARGE'],
    calculation_order: 4,
    is_active: true,
    created_by: 'admin',
    siteName: SITE_NAME,
  },
  {
    category_code: 'VAT',
    category_name: 'VAT',
    description: '15% on energy charge + service charge',
    is_base_charge: false,
    is_percentage_based: true,
    percentage_applies_to: ['KWH_FIXED_CHARGE', 'SERVICE_CHARGE'],
    calculation_order: 5,
    is_active: true,
    created_by: 'admin',
    siteName: SITE_NAME,
  },
  {
    category_code: 'GETFUND',
    category_name: 'GETFund',
    description: '2.5% on energy charge + service charge',
    is_base_charge: false,
    is_percentage_based: true,
    percentage_applies_to: ['KWH_FIXED_CHARGE', 'SERVICE_CHARGE'],
    calculation_order: 6,
    is_active: true,
    created_by: 'admin',
    siteName: SITE_NAME,
  },
  {
    category_code: 'NHIL',
    category_name: 'NHIL',
    description: '2.5% on energy charge + service charge',
    is_base_charge: false,
    is_percentage_based: true,
    percentage_applies_to: ['KWH_FIXED_CHARGE', 'SERVICE_CHARGE'],
    calculation_order: 7,
    is_active: true,
    created_by: 'admin',
    siteName: SITE_NAME,
  },
];

// Ghana Billing Rates
const billingRates = [
  {
    cost_category: 'KWH_FIXED_CHARGE',
    rate: 126.0, // Update with your actual rate per kWh
    rate_type: 'FIXED',
    effective_from: new Date('2024-01-01').getTime(),
    effective_to: new Date('2035-12-31').getTime(),
    created_by: 'admin',
    is_active: true,
    siteName: SITE_NAME,
  },
  {
    cost_category: 'SERVICE_CHARGE',
    rate: 16.4384, // Per day rate
    rate_type: 'DAILY',
    effective_from: new Date('2024-01-01').getTime(),
    effective_to: new Date('2035-12-31').getTime(),
    created_by: 'admin',
    is_active: true,
    siteName: SITE_NAME,
  },
  {
    cost_category: 'NATIONAL_ELECTRIFICATION',
    rate: 2.0,
    rate_type: 'PERCENTAGE',
    effective_from: new Date('2024-01-01').getTime(),
    effective_to: new Date('2035-12-31').getTime(),
    created_by: 'admin',
    is_active: true,
    siteName: SITE_NAME,
  },
  {
    cost_category: 'STREET_LIGHT',
    rate: 3.0,
    rate_type: 'PERCENTAGE',
    effective_from: new Date('2024-01-01').getTime(),
    effective_to: new Date('2035-12-31').getTime(),
    created_by: 'admin',
    is_active: true,
    siteName: SITE_NAME,
  },
  {
    cost_category: 'VAT',
    rate: 15.0,
    rate_type: 'PERCENTAGE',
    effective_from: new Date('2024-01-01').getTime(),
    effective_to: new Date('2035-12-31').getTime(),
    created_by: 'admin',
    is_active: true,
    siteName: SITE_NAME,
  },
  {
    cost_category: 'GETFUND',
    rate: 2.5,
    rate_type: 'PERCENTAGE',
    effective_from: new Date('2024-01-01').getTime(),
    effective_to: new Date('2035-12-31').getTime(),
    created_by: 'admin',
    is_active: true,
    siteName: SITE_NAME,
  },
  {
    cost_category: 'NHIL',
    rate: 2.5,
    rate_type: 'PERCENTAGE',
    effective_from: new Date('2024-01-01').getTime(),
    effective_to: new Date('2035-12-31').getTime(),
    created_by: 'admin',
    is_active: true,
    siteName: SITE_NAME,
  },
];

async function setupGhanaBilling() {
  console.log('🇬🇭 Setting up Ghana billing configuration...');

  try {
    // 1. Create Cost Categories
    console.log('\n📊 Creating cost categories...');
    for (const category of costCategories) {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/server/elements/cost_categories/records`,
          category,
          {
            params: { customerid: CUSTOMER_ID, userid: USER_ID },
            headers: { 'Content-Type': 'application/json' },
          },
        );
        console.log(`✅ Created category: ${category.category_name}`);
      } catch (error) {
        if (error.response && error.response.status === 409) {
          console.log(`⚠️ Category already exists: ${category.category_name}`);
        } else {
          console.error(`❌ Failed to create category ${category.category_name}:`, error.message);
        }
      }
    }

    // 2. Create Billing Rates
    console.log('\n💰 Creating billing rates...');
    for (const rate of billingRates) {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/server/elements/billing_rates/records`,
          rate,
          {
            params: { customerid: CUSTOMER_ID, userid: USER_ID },
            headers: { 'Content-Type': 'application/json' },
          },
        );
        console.log(`✅ Created rate: ${rate.cost_category} - ${rate.rate}${rate.rate_type === 'PERCENTAGE' ? '%' : ''}`);
      } catch (error) {
        if (error.response && error.response.status === 409) {
          console.log(`⚠️ Rate already exists: ${rate.cost_category}`);
        } else {
          console.error(`❌ Failed to create rate ${rate.cost_category}:`, error.message);
        }
      }
    }

    // 3. Verify Setup
    console.log('\n🔍 Verifying setup...');

    // Check cost categories
    const categoriesResponse = await axios.get(
      `${API_BASE_URL}/server/elements/cost_categories/records`,
      { params: { customerid: CUSTOMER_ID, userid: USER_ID } },
    );
    console.log(`✅ Found ${categoriesResponse.data.length} cost categories`);

    // Check billing rates
    const ratesResponse = await axios.get(
      `${API_BASE_URL}/server/elements/billing_rates/records`,
      { params: { customerid: CUSTOMER_ID, userid: USER_ID } },
    );
    console.log(`✅ Found ${ratesResponse.data.length} billing rates`);

    console.log('\n🎉 Ghana billing setup completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Update your .env.ghana file with VUE_APP_CURRENCY_SYMBOL=GHS');
    console.log('2. Test the billing calculation with your consumption data');
    console.log('3. Verify the calculation matches your expected amounts');
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the setup
setupGhanaBilling();
