#!/usr/bin/env node

/**
 * Environment Variables Checker
 * Verifies that all required environment variables are set
 */

// Load .env.local file
require('dotenv').config({ path: '.env.local' });

const requiredVars = [
  'RESEND_API_KEY',
  'NEXT_PUBLIC_SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
];

const optionalVars = [
  'SQUARE_ACCESS_TOKEN',
  'SQUARE_LOCATION_ID',
  'SQUARE_ENVIRONMENT',
  'NEXT_PUBLIC_BASE_URL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_REFRESH_TOKEN',
  'GOOGLE_BUSINESS_ACCOUNT_NAME',
  'GOOGLE_BUSINESS_LOCATION_NAME',
];

console.log('🔍 Checking environment variables...\n');

let missing = [];
let found = [];

requiredVars.forEach(varName => {
  if (process.env[varName]) {
    found.push(varName);
    console.log(`✅ ${varName} is set`);
  } else {
    missing.push(varName);
    console.log(`❌ ${varName} is MISSING (required)`);
  }
});

console.log('\n📦 Optional variables:\n');

optionalVars.forEach(varName => {
  if (process.env[varName]) {
    console.log(`✅ ${varName} is set`);
  } else {
    console.log(`⚠️  ${varName} is not set (optional)`);
  }
});

console.log('\n' + '='.repeat(60) + '\n');

if (missing.length === 0) {
  console.log('✅ All required environment variables are set!');
  console.log('\n🎯 Next steps:');
  console.log('   1. Verify your Resend domain is verified');
  console.log('   2. Run the NextAuth SQL schema in Supabase');
  console.log('   3. Restart your dev server: pnpm dev');
  process.exit(0);
} else {
  console.log(`❌ ${missing.length} required variable(s) missing:\n`);
  missing.forEach(varName => {
    console.log(`   • ${varName}`);
  });
  console.log('\n📝 Create a .env.local file with these variables.');
  process.exit(1);
}

