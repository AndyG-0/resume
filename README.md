# Andy Gilbreath - Interactive Web Resume

A modern, interactive web resume built with HTML5, CSS3, and vanilla JavaScript. Hosted on GitHub Pages with automated CI/CD deployment.

## 🚀 Features

- **Responsive Design**: Optimized for all devices and screen sizes
- **Interactive Elements**: Smooth scrolling, animations, and dynamic content
- **Professional Styling**: Modern design with clean typography and color scheme
- **Performance Optimized**: Minified assets, lazy loading, and optimized animations
- **SEO Friendly**: Semantic HTML, meta tags, and sitemap generation
- **Accessibility**: WCAG compliant with keyboard navigation support
- **CI/CD Pipeline**: Automated deployment to GitHub Pages with performance monitoring

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Fonts**: Inter (primary), JetBrains Mono (code)
- **Icons**: Font Awesome 6
- **Hosting**: GitHub Pages
- **CI/CD**: GitHub Actions
- **Performance**: Lighthouse CI monitoring

## 📁 Project Structure

```
resume/
├── index.html              # Main HTML file
├── styles.css             # CSS styles
├── script.js              # JavaScript functionality
├── .github/
│   └── workflows/
│       └── deploy.yml     # GitHub Actions workflow
├── .lighthouserc.json     # Lighthouse CI configuration
├── README.md              # Project documentation
└── .gitignore            # Git ignore rules
```

## 🎯 Key Sections

1. **Hero Section**: Introduction with animated code editor visual
2. **About**: Professional summary and core competencies
3. **Skills**: Filterable technical skills with categories
4. **Experience**: Interactive timeline with expandable content
5. **Education**: Academic background and personal projects
6. **Contact**: Multiple contact methods with call-to-action

## 🚀 Getting Started

### Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/resume.git
   cd resume
   ```

2. Open with a local server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx http-server
   
   # Using PHP
   php -S localhost:8000
   ```

3. Visit `http://localhost:8000` in your browser

### GitHub Pages Deployment

1. Push your changes to the `main` branch
2. The GitHub Actions workflow will automatically:
   - Build and optimize the assets
   - Validate HTML
   - Deploy to GitHub Pages
   - Run Lighthouse performance tests

3. Your resume will be available at: `https://YOUR_USERNAME.github.io/resume/`

## 📊 Performance Features

- **Minified Assets**: HTML, CSS, and JavaScript are automatically minified
- **Optimized Images**: Lazy loading and responsive images
- **Smooth Animations**: Hardware-accelerated CSS animations
- **Efficient JavaScript**: Debounced scroll events and intersection observers
- **SEO Optimization**: Meta tags, structured data, and sitemap

## 🎨 Customization

### Colors
Update the CSS custom properties in `styles.css`:
```css
:root {
    --primary-color: #2563eb;
    --secondary-color: #64748b;
    --accent-color: #f59e0b;
    /* ... more colors */
}
```

### Content
Update the content in `index.html` with your own information:
- Personal details
- Work experience
- Skills and technologies
- Education background
- Contact information

### Styling
Modify `styles.css` to customize:
- Typography and fonts
- Layout and spacing
- Animations and transitions
- Responsive breakpoints

## 🔧 Configuration

### GitHub Actions
Update `.github/workflows/deploy.yml`:
- Replace `YOUR_USERNAME` with your GitHub username
- Customize build steps as needed
- Add environment variables if required

### Lighthouse CI
Modify `.lighthouserc.json` to adjust performance thresholds:
```json
{
  "assert": {
    "assertions": {
      "categories:performance": ["warn", {"minScore": 0.9}],
      "categories:accessibility": ["error", {"minScore": 0.95}]
    }
  }
}
```

## 📱 Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 Contributing

Feel free to fork this project and customize it for your own use. If you find bugs or have suggestions for improvements, please open an issue or submit a pull request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📞 Contact

- **Email**: andy.gilbreath@gmail.com
- **LinkedIn**: [Your LinkedIn Profile]
- **GitHub**: [Your GitHub Profile]

---

Built with ❤️ using modern web technologies