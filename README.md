# wk7_d5_assignment_proxy-key

## Live App

https://github.com/olivermarroquin/wk7-d5-assignment-proxy-key

## Overview

This project uses a proxy server deployed on Render to securely retrieve an API key and call a key-based API without exposing the key in the frontend.

## How It Works

- The frontend sends a POST request to the deployed proxy-key service (`/get-key`)
- The proxy returns the API key from a Render environment variable
- The frontend uses that key to call the Cloudflare AI API
- The response is rendered in the chat UI

## Security Note

- The API key is stored in **Render environment variables**
- The key is **NOT committed to GitHub**
- The key is **NOT hardcoded in the frontend code**
