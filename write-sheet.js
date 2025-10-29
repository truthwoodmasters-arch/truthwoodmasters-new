import 'dotenv/config';
import { google } from 'googleapis';

async function writeSheet() {
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });

  const spreadsheetId = '1PBfhhq1adU7B6jmLoYjADeCHXD1A12KbnfXCGbADsxk'; // Your Google Sheet ID

  // Example data to append — you can later replace this with dynamic data
  const newRow = [
    new Date().toLocaleDateString(), // Date Ordered
    'John Doe',                      // Customer Name
    '+254700000000',                 // Contact
    'Mahogany Coffee Table',         // Item Name
    'Large'                          // Size
  ];

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Orders!A1:E1', // change "Orders" if your tab name is different
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [newRow],
    },
  });

  console.log('✅ New row added successfully!');
  console.log(response.data.updates);
}

writeSheet().catch(console.error);