# Windows Laptop Setup Guide (for Antigravity)

> **For Panos:** Open **Antigravity** on Loukas's Windows laptop and tell the agent:
> *"Follow the setup instructions at `https://raw.githubusercontent.com/panlybero/loukas-site/main/WINDOWS_SETUP.md` to set up Loukas's laptop for editing his website."*

---

## Instructions for the Coding Agent

Follow these steps in order on Windows (PowerShell). Keep explanations short and plain—only pause to ask the user when interactive login (GitHub browser sign-in) is needed.

### Step 1: Allow Local npm Scripts in PowerShell & Check Prerequisites (`git`, `node`, `gh`)
On fresh Windows machines, PowerShell blocks `npm.ps1` by default until `RemoteSigned` is enabled for the current user:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
git --version
node -v
npm -v
gh --version
```

Install anything missing using `winget` (built into Windows 10/11):
```powershell
winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
winget install --id GitHub.cli -e --source winget --accept-package-agreements --accept-source-agreements
```
> If you installed any new tool, refresh `PATH` in PowerShell before continuing:
> ```powershell
> $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
> ```

### Step 2: Configure Git Identity & GitHub Authentication
1. Check if Git user identity is configured:
   ```powershell
   git config --global user.name
   git config --global user.email
   ```
   If missing, set them for Loukas:
   ```powershell
   git config --global user.name "Loukas Lymperopoulos"
   git config --global user.email "loukasplates@gmail.com"
   git config --global core.autocrlf true
   ```
2. Check GitHub CLI authentication:
   ```powershell
   gh auth status
   ```
   If not logged in, run interactive browser login (guide Loukas/Panos to complete the 1-click browser sign-in using Loukas's GitHub account, which must be added as a collaborator on `panlybero/loukas-site`):
   ```powershell
   gh auth login --hostname github.com --git-protocol https --web
   gh auth setup-git
   ```

### Step 3: Clone the Website Repository
Clone into a clean, easy-to-find folder under the user's home directory (`$HOME\loukas-site`):
```powershell
$target = Join-Path $HOME "loukas-site"
if (-not (Test-Path $target)) {
    gh repo clone panlybero/loukas-site $target
}
Set-Location $target
git checkout main
git pull --ff-only origin main
```

### Step 4: Install Dependencies & Verify Everything Works
Inside `$HOME\loukas-site`, use `npm ci` (NOT `npm install`, so `package-lock.json` stays untouched on Windows):
```powershell
npm ci
npm run check
```
Verify that `npm run check` prints:
`All content files, schemas, menu references, and image assets validated cleanly.` and finishes the Vite build with exit code `0`.

### Step 5: Test Local Preview
Start the local preview server in the background (daemon mode) and verify it opens in the browser:
```powershell
npm run dev:open
```
Confirm the website loads at `http://localhost:5173`.

### Step 6: Finish & Welcome Loukas
Tell Loukas in plain English that his laptop is ready! Give him a short 4-bullet cheat sheet of things he can ask Antigravity anytime inside the `loukas-site` folder:
- *"Add a new dish / new menu to Private Chef or Catering"*
- *"Add these photos from my Downloads folder to the gallery or a dish"*
- *"Update my business name, phone number, email, or chatbot info"*
- *"Show me a private preview first, then publish it when I say go (or undo my last change)"*
