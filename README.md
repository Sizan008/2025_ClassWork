
# News Portal - Mock Backend (BSSE 1531)

This is a simple News Portal (frontend only) that uses `json-server` as a mock backend.
The project was prepared as part of an assignment.

## Project contents
- `db.json` - mock database (users, news, comments)
- `index.html`, `styles.css`, `app.js` - frontend static files
- `package.json` - helper npm scripts

## Requirements
- Node.js and npm
- (Optional) `npx serve` or any static file server
- `json-server` (recommended version 0.17.4)

## Install & Run (locally)
1. Install json-server:
```bash
npm install -g json-server@0.17.4
```
2. Start the mock API:
```bash
cd news-portal-1531
json-server --watch db.json --port 3000
```
3. Serve static files (from another terminal):
```bash
npx serve . -l 5500
```
4. Open `http://localhost:5500` in your browser.

## How to publish on GitHub
1. Create a new public repository on GitHub.
2. In this folder, initialize git and push:
```bash
git init
git add .
git commit -m "Initial commit - news portal assignment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git push -u origin main
```
3. After pushing, copy the repository URL and update the submission document `1531.docx`.

## Notes
- Login is simulated: select a user from dropdown.
- All create/edit/delete/comment actions use the logged-in user's id.
- Validation: title not empty, body at least 20 chars, comment not empty.

