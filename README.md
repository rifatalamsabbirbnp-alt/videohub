VIDEOHUB - HTML/CSS/JavaScript DEMO

FILES
- index.html : public homepage, video player, membership page
- style.css  : shared responsive design
- script.js  : public website functionality
- admin.html : admin login and dashboard interface
- admin.js   : demo admin features

HOW TO RUN
1. Extract this ZIP into a folder named VideoHub.
2. Open the folder in VS Code.
3. Open index.html in Chrome (or use VS Code Live Server).
4. Open admin.html for the demo admin dashboard.

DEMO ADMIN LOGIN
Username: admin
Password: 123456

FEATURES
- Video categories, search, latest/popular sorting
- Pagination: 20 videos per page
- Video watch page for HTTPS MP4 and supported YouTube/Vimeo embed URLs
- Demo membership plans: 1, 7, 15, 30 days
- Hide/show ad placeholders
- Admin add/edit/delete videos
- Local dashboard statistics
- Demo password change
- JSON backup export/import
- Basic SEO meta tags

IMPORTANT LIMITATIONS
This is a frontend-only learning demo.
- No PHP, database, server, or shared user accounts.
- Videos, views, settings, and membership are stored in the current browser's LocalStorage.
- Membership purchase is simulated; no real payment is taken.
- LocalStorage/sessionStorage can be modified or cleared by visitors.
- Client-side admin login is NOT secure. A public production site needs backend authentication,
  server-side authorization, database storage, secure password hashing, and payment verification.
- Ad placements are placeholders, not live ad network integrations.
- Only use video/image URLs that you own or have permission to embed.
