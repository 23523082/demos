# Firebase MCP Server

A minimal Node.js Model Context Protocol server with Firebase Firestore as the context source.

## Setup

1. Install dependencies:

   npm install

2. Copy `.env.example` to `.env` and fill in your Firebase details.

3. Provide Firebase credentials using one of the following methods:

   - `FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json`
   - `FIREBASE_SERVICE_ACCOUNT_JSON` with the full service account JSON as a string

4. Start the server:

   npm start

## Endpoints

- `GET /health`
  - Returns basic service health information.
- `POST /mcp/context`
  - Reads enabled context documents from Firestore and returns them as MCP-style payload.
- `POST /mcp/context/items`
  - Adds a new Firestore context document. The request body should be a JSON object.

## Firestore collection

This server uses the `mcp_context` collection in Firestore. Documents should include any fields you want to expose to clients.

## Notes

- If you use `FIREBASE_SERVICE_ACCOUNT_JSON`, make sure the JSON is valid and properly escaped in your `.env` file.
- If you use `applicationDefault` credentials, ensure `GOOGLE_APPLICATION_CREDENTIALS` is set in your environment.
