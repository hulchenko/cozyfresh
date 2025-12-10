#!/usr/bin/env node

// TODO: Remove this script once Google Business Profile API access is approved
// and refresh token has been added to .env.local
// This is a one-time setup script that's no longer needed after initial configuration

require('dotenv').config({ path: '.env.local' });

const { google } = require('googleapis');
const readline = require('readline');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('❌ Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in .env.local');
  console.error('\nPlease add them first:');
  console.error('GOOGLE_CLIENT_ID=your_client_id');
  console.error('GOOGLE_CLIENT_SECRET=your_client_secret');
  process.exit(1);
}

const SCOPES = ['https://www.googleapis.com/auth/business.manage'];
const REDIRECT_URI = 'http://localhost:8000';

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function getAuthUrl() {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  });
}

function question(query) {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
}

async function main() {
  console.log('🔐 Google Business Profile API - Refresh Token Generator\n');
  console.log('='.repeat(60));
  console.log('\n✅ Credentials loaded:');
  console.log(`   Client ID: ${CLIENT_ID.substring(0, 30)}...`);
  console.log(`   Client Secret: ${CLIENT_SECRET.substring(0, 10)}...`);
  console.log(`   Redirect URI: ${REDIRECT_URI}`);
  console.log('\n' + '='.repeat(60));
  console.log('\n📋 Steps:');
  console.log('1. Open the URL below in your browser');
  console.log('2. Sign in with your Google account (the one that manages your Business Profile)');
  console.log('3. Grant permissions');
  console.log('4. You\'ll be redirected to localhost:8000 (page may show error - that\'s OK!)');
  console.log('5. Copy the "code" parameter from the URL (everything after "code=")');
  console.log('6. ⚠️ IMPORTANT: Authorization codes expire in ~10 minutes. Get a fresh one!');
  console.log('\n' + '='.repeat(60) + '\n');

  const authUrl = getAuthUrl();
  console.log('🌐 Copy and open this URL in your browser:\n');
  console.log(authUrl);
  console.log('\n');
  console.log('💡 Tip: The URL will be very long. Make sure you copy the entire URL.');
  console.log('💡 Tip: Authorization codes expire quickly - paste the code immediately after getting it!\n');

  let code = await question('📋 Paste the authorization code from the redirect URL here: ');

  if (!code) {
    console.error('❌ No authorization code provided');
    rl.close();
    process.exit(1);
  }

  code = code.trim();
  
  if (code.includes('code=')) {
    code = code.split('code=')[1].split('&')[0];
    console.log('\n💡 Detected full URL, extracted code parameter');
  }

  if (code.includes('?')) {
    code = code.split('?')[1];
    if (code.includes('code=')) {
      code = code.split('code=')[1].split('&')[0];
    }
  }

  try {
    console.log('\n🔄 Exchanging authorization code for tokens...');
    console.log(`   Client ID: ${CLIENT_ID.substring(0, 30)}...`);
    console.log(`   Client Secret: ${CLIENT_SECRET.substring(0, 10)}...`);
    console.log(`   Redirect URI: ${REDIRECT_URI}`);
    console.log(`   Code (first 20 chars): ${code.substring(0, 20)}...`);
    console.log(`   Code length: ${code.length} characters\n`);
    
    const { tokens } = await oauth2Client.getToken(code);
    
    if (!tokens.refresh_token) {
      console.error('\n❌ No refresh token received.');
      console.error('💡 This might happen if you\'ve already authorized this app before.');
      console.error('   Try revoking access at: https://myaccount.google.com/permissions');
      console.error('   Then run this script again.');
      rl.close();
      process.exit(1);
    }

    console.log('\n✅ Success! Here\'s your refresh token:\n');
    console.log('='.repeat(60));
    console.log(tokens.refresh_token);
    console.log('='.repeat(60));
    console.log('\n📝 Add this to your .env.local file:');
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}\n`);

  } catch (error) {
    console.error('\n❌ Error getting token:', error.message);
    if (error.response) {
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
    }
    
    if (error.message.includes('invalid_client')) {
      console.error('\n💡 Troubleshooting "invalid_client" error:');
      console.error('   1. Verify your Client ID and Client Secret in .env.local match Google Cloud Console');
      console.error('   2. Check for extra spaces or quotes around the values');
      console.error('   3. Ensure redirect URI "http://localhost:8000" is added in Google Cloud Console');
      console.error('   4. Go to: https://console.cloud.google.com/apis/credentials');
      console.error('   5. Click your OAuth 2.0 Client ID');
      console.error('   6. Verify "Authorized redirect URIs" includes: http://localhost:8000');
    }
    
    rl.close();
    process.exit(1);
  }

  rl.close();
}

main();

