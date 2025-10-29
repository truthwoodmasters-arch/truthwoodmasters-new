// test-google.js
const { google } = require("googleapis");
const path = require("path");

async function testGoogleSheets() {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: path.join(__dirname, "credentials.json"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    
    // 🔹 Replace this with your actual Google Sheet ID
    const spreadsheetId = "1PBfhhq1adU7B6jmLoYjADeCHXD1A12KbnfXCGbADsxk";

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "Sheet1!A1:B5",
    });

    console.log("✅ Connected successfully!");
    console.log("Sheet data:");
    console.log(response.data.values);
  } catch (error) {
    console.error("❌ Error connecting to Google Sheets:", error);
  }
}
