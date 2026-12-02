# My Portfolio

A personal portfolio site built with plain HTML, CSS and JavaScript. **All your content lives in one
file, `projects.json`.** You never need to touch the other files to update your name, skills or projects.

## Folder structure

```
index.html        the page (do not edit)
style.css         the design (do not edit)
script.js         the behavior (do not edit)
projects.json     YOUR CONTENT: the only file you edit
README.md         this guide
images/           your photos and project screenshots
assets/           your CV (assets/cv.pdf)
```

File names on GitHub are **case-sensitive**: `Profile.jpg` and `profile.jpg` are different files.

---

## A. Personal information

Open `projects.json` and edit the `profile` block:

```json
"profile": {
  "name": "Your Name",
  "role": "Your Role",
  "intro": "One or two sentences shown on the first screen.",
  "bio": "A few sentences for the About section.",
  "location": "Your City, Country",
  "education": "Your School or University",
  "email": "you@example.com",
  "image": "images/profile.jpg",
  "cv": "assets/cv.pdf"
}
```

- **name, role, intro** appear in the hero. The name also appears in the header and footer.
- **bio, location, education** appear in About. Leave one as `""` to hide that line.
- **email** must be a real address (`name@domain.com`). If it is empty or invalid, the email link and
  the contact form are hidden.
- **image** is your profile picture. Upload it to `images/` and use the same file name here. A portrait
  photo about 800 x 1000 px (4:5) works best. If the file is missing, a placeholder shows instead.
- **cv**: upload your PDF to `assets/` and set the path (for example `"assets/cv.pdf"`). Leave it as
  `""` and the Download CV button is hidden.

## B. Skills

Each skill is one item in the `skills` list:

```json
{ "name": "JavaScript", "category": "Frontend Development", "level": 80 }
```

- **name**: required.
- **category**: use exactly one of these four (spelling and capital letters matter):
  - `Frontend Development`
  - `Programming`
  - `Tools and Technologies`
  - `Other Skills`

  Anything else is placed under Other Skills.
- **level**: optional, a number from 0 to 100. With a level, the card shows a progress bar and
  percentage. Without one, it shows only the name.

**Add** a skill: copy one `{ ... }` block, paste it after another block, and put a comma between them.
**Edit**: change the text between the quotes. **Remove**: delete the whole `{ ... }` block, and make sure
the block before it now has no comma if it is the last one.

## C. Projects

Each project is one item in the `projects` list:

```json
{
  "title": "Project One",
  "description": "What it does and what you built.",
  "image": "images/project-1.jpg",
  "demo": "https://example.com",
  "github": "https://github.com/username/project-one",
  "category": "Websites",
  "tags": ["HTML", "CSS", "JavaScript"]
}
```

| Property | What it does |
|---|---|
| `title` | Required. A project with no title is skipped. |
| `description` | Short text on the card. |
| `image` | Screenshot path, for example `images/project-1.jpg`. Missing file shows a placeholder. |
| `demo` | Live Demo link. Use a full URL starting with `https://`. Empty `""` hides the button. |
| `github` | GitHub link, same rules. Empty `""` hides the button. |
| `category` | One of `Websites`, `Web Applications`, `UI/UX`, `Other`. Anything else becomes Other. |
| `tags` | A list of small labels, for example `["Python", "API"]`. |

The filter buttons are built automatically from the categories your projects use, so you never edit them.
The order in the file is the order on the page. With no projects, the page says "No projects to show yet."

## D. Screenshots

1. Take a screenshot of your project. A landscape image about 1280 x 800 px (16:10) fits the card best.
2. Name it something simple with no spaces, for example `project-4.jpg`.
3. Upload it to the `images/` folder (see section H for how to upload from a phone).
4. In `projects.json`, set that project's `"image"` to `"images/project-4.jpg"`.

Keep each image under about 500 KB so the site loads fast. If an image does not appear, check that the
name and capital letters match exactly, including the `.jpg` or `.png` ending.

## E. Social links

Edit the `socials` block:

```json
"socials": {
  "github": "https://github.com/your-username",
  "linkedin": "https://www.linkedin.com/in/your-username",
  "twitter": "",
  "instagram": "",
  "facebook": ""
}
```

Use full links starting with `https://`. An empty `""` hides that icon everywhere (hero, contact and
footer). The five keys above are the only ones supported.

## F. Create a GitHub repository and upload the files

1. Sign in at github.com (create a free account if you do not have one).
2. Tap **+** then **New repository**.
3. Name it. To get the address `https://your-username.github.io/`, name it exactly
   `your-username.github.io`. Any other name works too, and the site will be at
   `https://your-username.github.io/repo-name/`.
4. Choose **Public**, then **Create repository**.
5. Tap **uploading an existing file** (or **Add file** then **Upload files**).
6. Select `index.html`, `style.css`, `script.js`, `projects.json` and `README.md`, then **Commit changes**.
7. For the folders: tap **Add file** then **Create new file**, type `images/placeholder.txt` as the
   file name (typing the `/` makes the folder), add any text, and commit. Do the same for `assets/`.
   After that you can upload pictures into those folders (section H).

Empty folders cannot be uploaded to GitHub, which is why each folder needs at least one file.

## G. Publish with GitHub Pages

1. Open your repository, then **Settings**.
2. Tap **Pages** in the side menu.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set the branch to **main** and the folder to **/ (root)**, then tap **Save**.
5. Wait one or two minutes, refresh the Pages screen, and open the address it shows.

After each change you make, the site updates in about a minute. If you still see the old version,
refresh the page.

## H. Update the site from an Android phone

**Edit text with the GitHub Mobile app**

1. Open the app and tap your repository.
2. Open `projects.json`.
3. Tap the edit (pencil) button, change the text, then commit the change.

**Edit and upload with Chrome (github.com)**

- **Edit a file:** open the file, tap the **pencil icon**, change it, tap **Commit changes**, then
  **Commit changes** again.
- **Upload a picture or your CV:** open the `images` (or `assets`) folder, tap **Add file**, then
  **Upload files**, choose the file from your phone, and tap **Commit changes**.
- If you cannot see a button, open Chrome's menu (three dots) and turn on **Desktop site**.
- After uploading a picture, remember to set its path in `projects.json` (sections A and C).

**Before you commit, check your JSON.** One missing comma or quote breaks the whole site. The rules:
double quotes only, a comma between items, and no comma after the last item. If the Projects section
shows "Projects could not be loaded", the file almost certainly has a typo. Paste it into any online
JSON validator to find the line.

## I. Preview on your own computer

Open the folder in a terminal and run one of these, then visit **http://localhost:8000**:

```
python -m http.server 8000
```

Or in VS Code, install the **Live Server** extension, right-click `index.html`, and choose
**Open with Live Server**.

**Why not just double-click `index.html`?** The page loads your content with `fetch()`, and browsers
block `fetch()` for files opened directly from disk (`file://` addresses). You would see the menu and
headings but "Projects could not be loaded" and no content. A local server serves the files over
`http://`, which works the same way GitHub Pages does.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Name, skills and projects are all blank | `projects.json` has a typo (comma or quote), or you opened the file directly (section I). |
| A picture does not show | Check the exact file name, capital letters and path in `projects.json`. |
| A button is missing from a project | Its `demo` or `github` is empty or does not start with `https://`. |
| Contact form is missing | `profile.email` is empty or not a valid address. |
| A skill appears in "Other Skills" | The category spelling does not match one of the four names exactly. |
| Change not visible after commit | Wait a minute, then refresh. |
