import 'dotenv/config';
import { google } from 'googleapis';
import fs from 'fs';

async function readSheet() {
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });

  const spreadsheetId = '1PBfhhq1adU7B6jmLoYjADeCHXD1A12KbnfXCGbADsxk'; // your actual Sheet ID
  const range = 'Orders!A1:E10'; // replace "Orders" with your actual sheet tab name if different

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const rows = response.data.values;
  if (rows && rows.length) {
    console.log('🧾 Data from Google Sheet:');
    console.table(rows);
  } else {
    console.log('No data found.');
  }
}

readSheet().catch(console.error);