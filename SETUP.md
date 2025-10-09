# GitHub Pages Setup Guide

This guide will help you set up GitHub Pages hosting for your interactive resume with automated CI/CD deployment.

## Prerequisites

- GitHub account
- Git installed on your local machine
- Basic knowledge of Git commands

## Step 1: Create GitHub Repository

1. **Create a new repository on GitHub:**
   - Go to https://github.com/new
   - Repository name: `resume` (or your preferred name)
   - Description: "Interactive web resume - Senior Software Engineer & Security Architect"
   - Make it **Public** (required for free GitHub Pages)
   - Initialize with README: **No** (we already have files)
   - Add .gitignore: **No** (we already have one)
   - Choose a license: **MIT License** (recommended)

2. **Note your repository URL:**
   - It will be: `https://github.com/YOUR_USERNAME/resume`

## Step 2: Update Configuration Files

Before pushing to GitHub, update these files with your GitHub username:

### 1. Update GitHub Actions Workflow
Edit `.github/workflows/deploy.yml`:
- Replace `YOUR_USERNAME` with your actual GitHub username in the sitemap generation section

### 2. Update README.md
Edit `README.md`:
- Replace all instances of `YOUR_USERNAME` with your GitHub username
- Update contact links with your actual profiles

### 3. Update Package.json
Edit `package.json`:
- Replace `YOUR_USERNAME` with your GitHub username in the homepage and repository URLs

## Step 3: Push Code to GitHub

1. **Initialize Git repository:**
   ```bash
   cd /path/to/your/resume
   git init
   ```

2. **Add all files:**
   ```bash
   git add .
   ```

3. **Commit your files:**
   ```bash
   git commit -m "Initial commit: Interactive web resume with CI/CD"
   ```

4. **Add remote origin:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/resume.git
   ```

5. **Push to GitHub:**
   ```bash
   git push -u origin main
   ```

## Step 4: Configure GitHub Pages

1. **Go to your repository on GitHub:**
   - Navigate to `https://github.com/YOUR_USERNAME/resume`

2. **Access Settings:**
   - Click on the "Settings" tab

3. **Navigate to Pages:**
   - In the left sidebar, click "Pages"

4. **Configure Source:**
   - **Source**: Deploy from a branch
   - **Branch**: `gh-pages` (this will be created by GitHub Actions)
   - **Folder**: `/ (root)`
   - Click "Save"

## Step 5: Enable GitHub Actions

1. **Check Actions tab:**
   - Go to the "Actions" tab in your repository
   - You should see the workflow running automatically

2. **Grant necessary permissions:**
   - Go to Settings → Actions → General
   - Under "Workflow permissions":
     - Select "Read and write permissions"
     - Check "Allow GitHub Actions to create and approve pull requests"
   - Click "Save"

## Step 6: Monitor Deployment

1. **Watch the Actions workflow:**
   - Go to Actions tab
   - Click on the running workflow
   - Monitor the build and deploy process

2. **Check deployment status:**
   - Once completed, go to Settings → Pages
   - You'll see: "Your site is published at https://YOUR_USERNAME.github.io/resume/"

## Step 7: Access Your Resume

Your resume will be available at:
```
https://YOUR_USERNAME.github.io/resume/
```

## Troubleshooting

### Workflow Fails
- Check the Actions tab for error messages
- Ensure all file paths are correct
- Verify repository permissions

### Pages Not Working
- Make sure the repository is public
- Check that GitHub Pages is enabled
- Verify the source branch is set correctly

### 404 Error
- Ensure the `index.html` file is in the root directory
- Check that the build process completed successfully

## Customization Options

### Custom Domain (Optional)
1. **Add CNAME file:**
   ```bash
   echo "yourdomain.com" > CNAME
   git add CNAME
   git commit -m "Add custom domain"
   git push
   ```

2. **Configure DNS:**
   - Add CNAME record pointing to `YOUR_USERNAME.github.io`

### Environment Variables
If you need to add API keys or other secrets:
1. Go to Settings → Secrets and variables → Actions
2. Add your secrets
3. Reference them in the workflow file

## Updating Your Resume

1. **Make changes locally:**
   - Edit HTML, CSS, or JavaScript files
   - Test changes with local server: `python3 -m http.server 8000`

2. **Commit and push:**
   ```bash
   git add .
   git commit -m "Update resume content"
   git push
   ```

3. **Automatic deployment:**
   - GitHub Actions will automatically build and deploy
   - Changes will be live in 2-5 minutes

## Performance Monitoring

The setup includes Lighthouse CI for performance monitoring:
- Performance scores are checked on each deployment
- Reports are available in the Actions tab
- Warnings/errors will appear if scores drop below thresholds

## Security Best Practices

1. **Keep dependencies updated:**
   - Regularly update GitHub Actions versions
   - Monitor for security vulnerabilities

2. **Review workflow permissions:**
   - Only grant necessary permissions
   - Regular security audits

3. **Protect sensitive information:**
   - Never commit API keys or passwords
   - Use GitHub secrets for sensitive data

## Support

If you encounter issues:
1. Check the Actions logs for detailed error messages
2. Review GitHub Pages documentation
3. Ensure all file paths and configurations are correct

Your professional resume is now live and automatically maintained with every update!