#!/usr/bin/env node

// TODO: Remove this script once Google Business Profile API access is approved
// and account/location names have been added to .env.local
// This is a one-time setup script that's no longer needed after initial configuration

require('dotenv').config({ path: '.env.local' });

const { google } = require('googleapis');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;

if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
  console.error('❌ Missing OAuth credentials in .env.local');
  console.error('\nRequired variables:');
  console.error('  - GOOGLE_CLIENT_ID');
  console.error('  - GOOGLE_CLIENT_SECRET');
  console.error('  - GOOGLE_REFRESH_TOKEN');
  console.error('\nSee GOOGLE_BUSINESS_PROFILE_SETUP.md for setup instructions.');
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  'http://localhost'
);

oauth2Client.setCredentials({
  refresh_token: REFRESH_TOKEN,
});

async function getAccountInfo() {
  const mybusiness = google.mybusinessaccountmanagement({
    version: 'v1',
    auth: oauth2Client,
  });

  try {
    console.log('🔄 Fetching account information...\n');
    
    const accountsResponse = await mybusiness.accounts.list();
    
    if (!accountsResponse.data.accounts || accountsResponse.data.accounts.length === 0) {
      console.error('❌ No accounts found. Make sure your Google account has access to a Business Profile.');
      process.exit(1);
    }

    const account = accountsResponse.data.accounts[0];
    const accountName = account.name;
    
    console.log('✅ Account found:');
    console.log(`   Account Name: ${accountName}`);
    console.log(`   Account Type: ${account.type || 'N/A'}\n`);

    console.log('🔄 Fetching locations...\n');
    
    const locationsResponse = await mybusiness.accounts.locations.list({
      parent: accountName,
    });

    if (!locationsResponse.data.locations || locationsResponse.data.locations.length === 0) {
      console.error('❌ No locations found for this account.');
      process.exit(1);
    }

    console.log(`✅ Found ${locationsResponse.data.locations.length} location(s):\n`);
    
    locationsResponse.data.locations.forEach((location, index) => {
      console.log(`Location ${index + 1}:`);
      console.log(`   Location Name: ${location.name}`);
      console.log(`   Title: ${location.title || 'N/A'}`);
      console.log(`   Store Code: ${location.storeCode || 'N/A'}`);
      console.log('');
    });

    const primaryLocation = locationsResponse.data.locations[0];
    
    console.log('='.repeat(60));
    console.log('\n📋 Add these to your .env.local file:\n');
    console.log(`GOOGLE_BUSINESS_ACCOUNT_NAME=${accountName}`);
    console.log(`GOOGLE_BUSINESS_LOCATION_NAME=${primaryLocation.name}`);
    console.log('\n' + '='.repeat(60));

  } catch (error) {
    console.error('❌ Error fetching account information:', error.message);
    
    if (error.response) {
      console.error('\nAPI Response:');
      console.error(JSON.stringify(error.response.data, null, 2));
      
      if (error.response.status === 403) {
        console.error('\n💡 This might mean:');
        console.error('   - API access not yet approved (see Step 2 in setup guide)');
        console.error('   - OAuth scopes not properly configured');
        console.error('   - Account does not have access to Business Profile API');
      }
    }
    
    process.exit(1);
  }
}

getAccountInfo();

