import { google } from "googleapis";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const auth = new google.auth.GoogleAuth({
  keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
});

const sheets = google.sheets({ version: "v4", auth });

const spreadsheetId = "1PBfhhq1adU7B6jmLoYjADeCHXD1A12KbnfXCGbADsxk"; // your sheet ID

async function testConnection() {
  try {
    const res = await sheets.spreadsheets.get({ spreadsheetId });
    console.log("✅ Successfully connected to:", res.data.properties.title);
  } catch (error) {
    console.error("❌ Error connecting to Google Sheets:", error.message);
  }
}

testConnection();
