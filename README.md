# MMKS Poster Upload Website

This project is a static website with a minimal backend for poster upload and display.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open the website:
```bash
http://localhost:3000/index.html
```

## Features

- `admin-dashboard.html` lets an admin upload poster images and metadata.
- `index.html` loads latest posters from the backend API and displays them in the homepage section.
- Uploaded images are saved to `uploads/` and poster metadata is saved to `posters.json`.

## Notes

- The site will work in a browser only when served from the Node.js server.
- If the backend is unavailable, the admin page will still fall back to local storage for poster previews.
