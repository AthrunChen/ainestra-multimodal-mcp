#!/usr/bin/env node
import { startStdioServer } from "../src/server.mjs";

startStdioServer({
  apiKey: process.env.AINESTRA_API_KEY || "",
  baseUrl: process.env.AINESTRA_BASE_URL || "https://api.ainestracloud.com",
});
