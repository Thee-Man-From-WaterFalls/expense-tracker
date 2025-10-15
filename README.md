# 💰 Personal Expense Tracker

A modern, responsive web application for tracking personal expenses with real-time visualization and data persistence. Built with vanilla HTML, CSS, and JavaScript.

## ✨ Features

### 🎯 Core Functionality
- **Add Expenses**: Easy form to add expenses with description, amount, and category
- **Real-time Visualization**: Interactive pie chart showing spending by category
- **Data Persistence**: All data automatically saved to browser's Local Storage
- **Expense Management**: View, filter, and delete individual expenses
- **Currency Formatting**: Displays amounts in readable ZMW format (e.g., 1,200.50 ZMW)

### 🎨 Modern UI/UX
- **Glassmorphism Design**: Modern glass-like effects with backdrop blur
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile devices
- **Dark/Light Mode**: Toggle between themes with smooth transitions
- **Smooth Animations**: Fade-out effects for deletions and micro-interactions
- **Clean Typography**: Professional font choices and spacing

### 📊 Advanced Features
- **Category Filtering**: Filter expenses by category
- **Export to CSV**: Download expense history as CSV file
- **Smart Date Display**: Shows "Today", "Yesterday", or relative dates
- **Demo Data**: Optional sample expenses for new users
- **Input Validation**: Prevents invalid data entry

## 🚀 Quick Start

1. **Clone or Download**: Get the project files
2. **Open**: Simply open `index.html` in any modern web browser
3. **Start Tracking**: Add your first expense and watch the magic happen!

## 📁 Project Structure

```
expense-tracker/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # All styles with CSS variables for theming
├── js/
│   └── script.js       # Complete JavaScript functionality
└── README.md           # This file
```

## 🛠️ Technical Details

### Built With
- **HTML5**: Semantic markup and modern form elements
- **CSS3**: Custom properties, Grid, Flexbox, and advanced animations
- **JavaScript ES6+**: Classes, modules, and modern syntax
- **Chart.js**: Beautiful, responsive pie charts via CDN
- **Font Awesome**: Professional icons via CDN

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Local Storage
All expense data is stored in the browser's Local Storage:
- Automatic saving on every change
- Data persists between sessions
- No server required

## 🎨 Design Features

### Color Scheme
- **Primary Gradient**: Purple to blue (#667eea → #764ba2)
- **Secondary Gradient**: Pink to red (#f093fb → #f5576c)
- **Success Gradient**: Blue to cyan (#4facfe → #00f2fe)
- **Warning Gradient**: Pink to yellow (#fa709a → #fee140)

### Responsive Breakpoints
- **Desktop**: 1024px+ (Two-column layout)
- **Tablet**: 768px - 1023px (Single column)
- **Mobile**: 480px - 767px (Optimized mobile layout)
- **Small Mobile**: < 480px (Compact layout)

### Animations
- Slide-in animations for new expenses
- Fade-out animations for deletions
- Smooth hover effects and transitions
- Chart animations with easing

## 📱 Mobile Optimization

- Touch-friendly button sizes
- Optimized form layouts
- Swipe-friendly expense list
- Responsive typography scaling
- Mobile-first CSS approach

## 🔧 Customization

### Adding New Categories
Edit the `categoryColors` and `categoryIcons` objects in `script.js`:

```javascript
this.categoryColors = {
    'Food': '#FF6384',
    'Transport': '#36A2EB',
    'YourCategory': '#YourColor'
};

this.categoryIcons = {
    'Food': '🍽️',
    'Transport': '🚗',
    'YourCategory': '🎯'
};
```

### Changing Currency
Modify the `formatCurrency` method in `script.js`:

```javascript
formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'  // Change to your currency
    }).format(amount);
}
```

### Theme Customization
Edit CSS variables in `:root` and `[data-theme="dark"]` selectors in `style.css`.

## 🚀 Deployment

### GitHub Pages
1. Push to GitHub repository
2. Enable GitHub Pages in repository settings
3. Select source branch
4. Access via `https://yourusername.github.io/repository-name`

### Netlify
1. Drag and drop the project folder to Netlify
2. Or connect GitHub repository for automatic deployments

### Any Web Server
Simply upload all files to any web server - no build process required!

## 🔒 Privacy & Security

- **No Server Required**: All data stays in your browser
- **No Tracking**: No analytics or external data collection
- **Offline Capable**: Works without internet connection
- **XSS Protection**: Input sanitization prevents script injection

## 🐛 Known Limitations

- Data is browser-specific (not synced across devices)
- Limited by Local Storage size (typically 5-10MB)
- No backup/restore functionality (use export feature)
- Requires JavaScript enabled

## 🤝 Contributing

Feel free to submit issues and enhancement requests! This is a vanilla JavaScript project, so contributions should maintain the no-framework approach.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🎯 Future Enhancements

- [ ] PWA (Progressive Web App) support
- [ ] Data sync across devices
- [ ] Budget tracking and alerts
- [ ] Recurring expense support
- [ ] Multiple currency support
- [ ] Advanced reporting and analytics

---

**Made with ❤️ using vanilla HTML, CSS, and JavaScript**
