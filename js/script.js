/**
 * Personal Expense Tracker - JavaScript Module
 * Modern expense tracking with Chart.js visualization and Local Storage persistence
 */

class ExpenseTracker {
    constructor() {
        // Initialize properties
        this.expenses = [];
        this.chart = null;
        this.trendChart = null;
        this.currentFilter = '';
        this.monthlyBudget = 0;
        this.searchQuery = '';
        this.dateRange = { start: null, end: null };
        this.sortBy = 'date-desc';
        
        // Category colors for chart
        this.categoryColors = {
            'Food': '#FF6384',
            'Transport': '#36A2EB',
            'Shopping': '#FFCE56',
            'Bills': '#4BC0C0',
            'Other': '#9966FF'
        };
        
        // Category icons
        this.categoryIcons = {
            'Food': '🍽️',
            'Transport': '🚗',
            'Shopping': '🛍️',
            'Bills': '📄',
            'Other': '📦'
        };
        
        // Financial tips array
        this.financialTips = [
            "Track your expenses daily to build better financial habits! 📊",
            "Set a realistic monthly budget and stick to it. 💰",
            "Review your spending patterns weekly to identify areas for improvement. 🔍",
            "The 50/30/20 rule: 50% needs, 30% wants, 20% savings. 📈",
            "Small savings add up! Cut unnecessary subscriptions. ✂️",
            "Always compare prices before making large purchases. 🛒",
            "Create an emergency fund with 3-6 months of expenses. 🏦",
            "Automate your savings to make it effortless. 🤖",
            "Cook at home more often to save on food expenses. 🍳",
            "Use public transport or carpool to reduce transport costs. 🚌"
        ];
        this.currentTipIndex = 0;
        
        // Achievements tracking
        this.achievements = {
            firstExpense: false,
            tenExpenses: false,
            fiftyExpenses: false,
            budgetSet: false,
            weekStreak: false
        };
        
        // Initialize the application
        this.init();
    }
    
    /**
     * Initialize the expense tracker application
     */
    init() {
        this.loadFromStorage();
        this.loadBudget();
        this.loadAchievements();
        this.bindEvents();
        this.updateUI();
        this.initCharts();
        this.loadTheme();
        this.displayRandomTip();
        this.updateAnalytics();
        this.updateBudgetDisplay();
    }
    
    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Form submission
        document.getElementById('expenseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });
        
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Filter toggle
        document.getElementById('filterBtn').addEventListener('click', () => {
            this.toggleFilter();
        });
        
        // Category filter
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.applyFilters();
        });
        
        // Search input
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.applyFilters();
        });
        
        // Sort by
        document.getElementById('sortBy').addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            this.applyFilters();
        });
        
        // Date range filters
        document.getElementById('startDate').addEventListener('change', (e) => {
            this.dateRange.start = e.target.value;
            this.applyFilters();
        });
        
        document.getElementById('endDate').addEventListener('change', (e) => {
            this.dateRange.end = e.target.value;
            this.applyFilters();
        });
        
        document.getElementById('clearDatesBtn').addEventListener('click', () => {
            this.clearDateFilters();
        });
        
        // Export functionality
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportToCSV();
        });
        
        // Budget functionality
        document.getElementById('budgetToggleBtn').addEventListener('click', () => {
            this.toggleBudgetSetup();
        });
        
        document.getElementById('saveBudgetBtn').addEventListener('click', () => {
            this.saveBudget();
        });
        
        // Data management
        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });
        
        document.getElementById('importFile').addEventListener('change', (e) => {
            this.importData(e);
        });
        
        document.getElementById('exportJsonBtn').addEventListener('click', () => {
            this.exportToJSON();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetData();
        });
        
        // Financial tips
        document.getElementById('nextTipBtn').addEventListener('click', () => {
            this.showNextTip();
        });
        
        // Achievement modal
        document.getElementById('closeAchievementBtn').addEventListener('click', () => {
            this.closeAchievement();
        });
        
        // Input formatting
        document.getElementById('amount').addEventListener('input', (e) => {
            this.formatAmountInput(e.target);
        });
    }
    
    /**
     * Add a new expense
     */
    addExpense() {
        const description = document.getElementById('description').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        
        // Validation
        if (!description || !amount || amount <= 0 || !category) {
            this.showToast('Please fill in all fields with valid data.', 'error');
            return;
        }
        
        // Create expense object
        const expense = {
            id: Date.now().toString(),
            description,
            amount,
            category,
            date: new Date().toISOString(),
            timestamp: Date.now()
        };
        
        // Add to expenses array
        this.expenses.unshift(expense);
        
        // Save to storage and update UI
        this.saveToStorage();
        this.updateUI();
        this.updateCharts();
        this.updateAnalytics();
        this.updateBudgetDisplay();
        this.clearForm();
        this.showToast('Expense added successfully!', 'success');
        
        // Check achievements
        this.checkAchievements();
    }
    
    /**
     * Delete an expense by ID
     */
    deleteExpense(id) {
        const expenseElement = document.querySelector(`[data-id="${id}"]`);
        
        if (expenseElement) {
            // Add fade-out animation
            expenseElement.classList.add('fade-out');
            
            // Remove after animation completes
            setTimeout(() => {
                this.expenses = this.expenses.filter(expense => expense.id !== id);
                this.saveToStorage();
                this.updateUI();
                this.updateCharts();
                this.updateAnalytics();
                this.updateBudgetDisplay();
                this.showToast('Expense deleted successfully!', 'success');
            }, 300);
        }
    }
    
    /**
     * Update the entire UI
     */
    updateUI() {
        this.updateSummary();
        this.renderExpenseList();
    }
    
    /**
     * Update summary statistics
     */
    updateSummary() {
        const filteredExpenses = this.getFilteredExpenses();
        const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        const count = filteredExpenses.length;
        
        document.getElementById('totalAmount').textContent = this.formatCurrency(total);
        document.getElementById('expenseCount').textContent = count;
    }
    
    /**
     * Render the expense list
     */
    renderExpenseList() {
        const expenseList = document.getElementById('expenseList');
        const filteredExpenses = this.getFilteredExpenses();
        
        if (filteredExpenses.length === 0) {
            expenseList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No expenses found.</p>
                    <span>${this.currentFilter ? 'Try changing the filter or add new expenses.' : 'Start by adding your first expense!'}</span>
                </div>
            `;
            return;
        }
        
        const expenseHTML = filteredExpenses.map(expense => `
            <div class="expense-item" data-id="${expense.id}">
                <div class="expense-info">
                    <div class="expense-description">${this.escapeHtml(expense.description)}</div>
                    <div class="expense-meta">
                        <span class="expense-category">${this.categoryIcons[expense.category]} ${expense.category}</span>
                        <span class="expense-date">${this.formatDate(expense.date)}</span>
                    </div>
                </div>
                <div class="expense-amount">${this.formatCurrency(expense.amount)}</div>
                <button class="delete-btn" onclick="expenseTracker.deleteExpense('${expense.id}')" title="Delete expense">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
        
        expenseList.innerHTML = expenseHTML;
    }
    
    /**
     * Initialize all Chart.js charts
     */
    initCharts() {
        this.initPieChart();
        this.initTrendChart();
    }
    
    /**
     * Initialize Chart.js pie chart
     */
    initPieChart() {
        const ctx = document.getElementById('expenseChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [],
                    borderWidth: 2,
                    borderColor: 'rgba(255, 255, 255, 0.8)',
                    hoverBorderWidth: 3,
                    hoverBorderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12,
                                family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
                            },
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim()
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        borderWidth: 1,
                        cornerRadius: 8,
                        displayColors: true,
                        callbacks: {
                            label: (context) => {
                                const label = context.label || '';
                                const value = this.formatCurrency(context.parsed);
                                const percentage = ((context.parsed / context.dataset.data.reduce((a, b) => a + b, 0)) * 100).toFixed(1);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
        
        this.updatePieChart();
    }
    
    /**
     * Update all charts
     */
    updateCharts() {
        this.updatePieChart();
        this.updateTrendChart();
    }
    
    /**
     * Update the pie chart with current expense data
     */
    updatePieChart() {
        const filteredExpenses = this.getFilteredExpenses();
        const noDataMessage = document.getElementById('noDataMessage');
        const chartCanvas = document.getElementById('expenseChart');
        
        if (filteredExpenses.length === 0) {
            noDataMessage.style.display = 'block';
            chartCanvas.style.display = 'none';
            return;
        }
        
        noDataMessage.style.display = 'none';
        chartCanvas.style.display = 'block';
        
        // Calculate category totals
        const categoryTotals = {};
        filteredExpenses.forEach(expense => {
            categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
        });
        
        // Prepare chart data
        const labels = Object.keys(categoryTotals);
        const data = Object.values(categoryTotals);
        const colors = labels.map(category => this.categoryColors[category]);
        
        // Update chart
        this.chart.data.labels = labels.map(label => `${this.categoryIcons[label]} ${label}`);
        this.chart.data.datasets[0].data = data;
        this.chart.data.datasets[0].backgroundColor = colors;
        
        this.chart.update('active');
    }
    
    /**
     * Get filtered and sorted expenses based on all active filters
     */
    getFilteredExpenses() {
        let filtered = [...this.expenses];
        
        // Apply category filter
        if (this.currentFilter) {
            filtered = filtered.filter(expense => expense.category === this.currentFilter);
        }
        
        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(expense => 
                expense.description.toLowerCase().includes(this.searchQuery) ||
                expense.category.toLowerCase().includes(this.searchQuery)
            );
        }
        
        // Apply date range filter
        if (this.dateRange.start) {
            const startDate = new Date(this.dateRange.start);
            startDate.setHours(0, 0, 0, 0);
            filtered = filtered.filter(expense => {
                const expenseDate = new Date(expense.date);
                expenseDate.setHours(0, 0, 0, 0);
                return expenseDate >= startDate;
            });
        }
        
        if (this.dateRange.end) {
            const endDate = new Date(this.dateRange.end);
            endDate.setHours(23, 59, 59, 999);
            filtered = filtered.filter(expense => {
                const expenseDate = new Date(expense.date);
                return expenseDate <= endDate;
            });
        }
        
        // Apply sorting
        filtered.sort((a, b) => {
            switch(this.sortBy) {
                case 'date-desc':
                    return b.timestamp - a.timestamp;
                case 'date-asc':
                    return a.timestamp - b.timestamp;
                case 'amount-desc':
                    return b.amount - a.amount;
                case 'amount-asc':
                    return a.amount - b.amount;
                case 'category':
                    return a.category.localeCompare(b.category);
                default:
                    return b.timestamp - a.timestamp;
            }
        });
        
        return filtered;
    }
    
    /**
     * Apply all filters and update UI
     */
    applyFilters() {
        this.updateUI();
        this.updateCharts();
        this.updateAnalytics();
    }
    
    /**
     * Toggle filter options visibility
     */
    toggleFilter() {
        const filterOptions = document.getElementById('filterOptions');
        filterOptions.classList.toggle('active');
    }
    
    /**
     * Clear date range filters
     */
    clearDateFilters() {
        document.getElementById('startDate').value = '';
        document.getElementById('endDate').value = '';
        this.dateRange = { start: null, end: null };
        this.applyFilters();
        this.showToast('Date filters cleared', 'info');
    }
    
    /**
     * Initialize trend chart (line chart)
     */
    initTrendChart() {
        const ctx = document.getElementById('trendChart').getContext('2d');
        
        this.trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Daily Spending',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim()
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        callbacks: {
                            label: (context) => `Spent: ${this.formatCurrency(context.parsed.y)}`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim(),
                            callback: (value) => this.formatCurrency(value)
                        },
                        grid: {
                            color: 'rgba(128, 128, 128, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim()
                        },
                        grid: {
                            color: 'rgba(128, 128, 128, 0.1)'
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
        
        this.updateTrendChart();
    }
    
    /**
     * Update trend chart with spending data over time
     */
    updateTrendChart() {
        const noTrendData = document.getElementById('noTrendData');
        const trendCanvas = document.getElementById('trendChart');
        
        if (this.expenses.length === 0) {
            noTrendData.style.display = 'block';
            trendCanvas.style.display = 'none';
            return;
        }
        
        noTrendData.style.display = 'none';
        trendCanvas.style.display = 'block';
        
        // Get last 14 days of data
        const dailyTotals = {};
        const today = new Date();
        
        // Initialize last 14 days
        for (let i = 13; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];
            dailyTotals[dateKey] = 0;
        }
        
        // Calculate daily totals
        this.expenses.forEach(expense => {
            const dateKey = expense.date.split('T')[0];
            if (dailyTotals.hasOwnProperty(dateKey)) {
                dailyTotals[dateKey] += expense.amount;
            }
        });
        
        const labels = Object.keys(dailyTotals).map(date => {
            const d = new Date(date);
            return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });
        const data = Object.values(dailyTotals);
        
        this.trendChart.data.labels = labels;
        this.trendChart.data.datasets[0].data = data;
        this.trendChart.update('active');
    }
    
    /**
     * Update analytics section
     */
    updateAnalytics() {
        // Get current month expenses
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthlyExpenses = this.expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate >= firstDayOfMonth;
        });
        
        // Calculate monthly total
        const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        document.getElementById('monthlyTotal').textContent = this.formatCurrency(monthlyTotal);
        
        // Calculate daily average
        const daysInMonth = now.getDate();
        const dailyAverage = daysInMonth > 0 ? monthlyTotal / daysInMonth : 0;
        document.getElementById('dailyAverage').textContent = this.formatCurrency(dailyAverage);
        
        // Find top category
        if (monthlyExpenses.length > 0) {
            const categoryTotals = {};
            monthlyExpenses.forEach(expense => {
                categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
            });
            
            const topCategory = Object.keys(categoryTotals).reduce((a, b) => 
                categoryTotals[a] > categoryTotals[b] ? a : b
            );
            document.getElementById('topCategory').textContent = `${this.categoryIcons[topCategory]} ${topCategory}`;
            
            // Generate insight message
            const topCategoryAmount = categoryTotals[topCategory];
            const percentage = ((topCategoryAmount / monthlyTotal) * 100).toFixed(0);
            document.getElementById('insightMessage').textContent = 
                `You spent most on ${topCategory} this month (\u200e${this.formatCurrency(topCategoryAmount)}, ${percentage}% of total) ${this.categoryIcons[topCategory]}`;
        } else {
            document.getElementById('topCategory').textContent = 'None';
            document.getElementById('insightMessage').textContent = 'Start tracking to see insights!';
        }
    }
    
    /**
     * Budget Management - Save budget
     */
    saveBudget() {
        const budgetInput = document.getElementById('budgetAmount');
        const amount = parseFloat(budgetInput.value);
        
        if (!amount || amount <= 0) {
            this.showToast('Please enter a valid budget amount', 'error');
            return;
        }
        
        this.monthlyBudget = amount;
        localStorage.setItem('expense-tracker-budget', amount.toString());
        
        this.toggleBudgetSetup();
        this.updateBudgetDisplay();
        this.showToast('Budget saved successfully!', 'success');
        
        // Check achievement
        if (!this.achievements.budgetSet) {
            this.achievements.budgetSet = true;
            this.saveAchievements();
            this.showAchievement('Budget Master!', 'You set your first monthly budget! \ud83c\udfaf');
        }
    }
    
    /**
     * Load budget from storage
     */
    loadBudget() {
        const saved = localStorage.getItem('expense-tracker-budget');
        if (saved) {
            this.monthlyBudget = parseFloat(saved);
            document.getElementById('budgetAmount').value = this.monthlyBudget;
        }
    }
    
    /**
     * Toggle budget setup visibility
     */
    toggleBudgetSetup() {
        const setup = document.getElementById('budgetSetup');
        const display = document.getElementById('budgetDisplay');
        
        if (this.monthlyBudget > 0) {
            setup.style.display = setup.style.display === 'none' ? 'flex' : 'none';
            display.style.display = display.style.display === 'none' ? 'block' : 'none';
        } else {
            setup.style.display = 'flex';
            display.style.display = 'none';
        }
    }
    
    /**
     * Update budget display with progress
     */
    updateBudgetDisplay() {
        if (this.monthlyBudget <= 0) {
            return;
        }
        
        // Show budget display, hide setup
        document.getElementById('budgetSetup').style.display = 'none';
        document.getElementById('budgetDisplay').style.display = 'block';
        
        // Get current month expenses
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthlyExpenses = this.expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate >= firstDayOfMonth;
        });
        
        const spent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        const remaining = this.monthlyBudget - spent;
        const percentage = (spent / this.monthlyBudget * 100).toFixed(1);
        
        // Update display
        document.getElementById('budgetTotal').textContent = this.formatCurrency(this.monthlyBudget);
        document.getElementById('budgetSpent').textContent = this.formatCurrency(spent);
        document.getElementById('budgetRemaining').textContent = this.formatCurrency(remaining);
        document.getElementById('budgetPercentage').textContent = `${percentage}%`;
        
        // Update progress bar
        const progressFill = document.getElementById('budgetProgressFill');
        progressFill.style.width = `${Math.min(percentage, 100)}%`;
        
        // Update progress bar color
        progressFill.className = 'budget-progress-fill';
        if (percentage >= 100) {
            progressFill.classList.add('danger');
        } else if (percentage >= 80) {
            progressFill.classList.add('warning');
        }
        
        // Show warning if over 80%
        const warning = document.getElementById('budgetWarning');
        if (percentage >= 80) {
            warning.style.display = 'flex';
        } else {
            warning.style.display = 'none';
        }
    }
    
    /**
     * Toast notification system
     */
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        }[type] || 'fa-info-circle';
        
        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
    
    /**
     * Check and award achievements
     */
    checkAchievements() {
        const count = this.expenses.length;
        
        // First expense
        if (count === 1 && !this.achievements.firstExpense) {
            this.achievements.firstExpense = true;
            this.saveAchievements();
            this.showAchievement('First Step!', 'You added your first expense! \ud83c\udf89');
        }
        
        // 10 expenses
        if (count === 10 && !this.achievements.tenExpenses) {
            this.achievements.tenExpenses = true;
            this.saveAchievements();
            this.showAchievement('Getting Started!', 'You\'ve tracked 10 expenses! Keep it up! \ud83d\udcaa');
        }
        
        // 50 expenses
        if (count === 50 && !this.achievements.fiftyExpenses) {
            this.achievements.fiftyExpenses = true;
            this.saveAchievements();
            this.showAchievement('Tracking Master!', 'Wow! 50 expenses tracked! You\'re a pro! \ud83c\udfc6');
        }
    }
    
    /**
     * Show achievement modal
     */
    showAchievement(title, message) {
        document.getElementById('achievementTitle').textContent = title;
        document.getElementById('achievementMessage').textContent = message;
        document.getElementById('achievementModal').classList.add('show');
    }
    
    /**
     * Close achievement modal
     */
    closeAchievement() {
        document.getElementById('achievementModal').classList.remove('show');
    }
    
    /**
     * Load achievements from storage
     */
    loadAchievements() {
        const saved = localStorage.getItem('expense-tracker-achievements');
        if (saved) {
            this.achievements = { ...this.achievements, ...JSON.parse(saved) };
        }
    }
    
    /**
     * Save achievements to storage
     */
    saveAchievements() {
        localStorage.setItem('expense-tracker-achievements', JSON.stringify(this.achievements));
    }
    
    /**
     * Display random financial tip
     */
    displayRandomTip() {
        this.currentTipIndex = Math.floor(Math.random() * this.financialTips.length);
        document.getElementById('tipText').textContent = this.financialTips[this.currentTipIndex];
    }
    
    /**
     * Show next financial tip
     */
    showNextTip() {
        this.currentTipIndex = (this.currentTipIndex + 1) % this.financialTips.length;
        document.getElementById('tipText').textContent = this.financialTips[this.currentTipIndex];
    }
    
    /**
     * Import data from JSON file
     */
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (Array.isArray(data.expenses)) {
                    this.expenses = data.expenses;
                    if (data.budget) {
                        this.monthlyBudget = data.budget;
                        localStorage.setItem('expense-tracker-budget', data.budget.toString());
                    }
                    this.saveToStorage();
                    this.updateUI();
                    this.updateCharts();
                    this.updateAnalytics();
                    this.updateBudgetDisplay();
                    this.showToast('Data imported successfully!', 'success');
                } else {
                    this.showToast('Invalid file format', 'error');
                }
            } catch (error) {
                this.showToast('Error reading file', 'error');
            }
        };
        reader.readAsText(file);
        
        // Reset file input
        event.target.value = '';
    }
    
    /**
     * Export data to JSON
     */
    exportToJSON() {
        const data = {
            expenses: this.expenses,
            budget: this.monthlyBudget,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.json`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showToast('Data exported successfully!', 'success');
    }
    
    /**
     * Reset all data with confirmation
     */
    resetData() {
        if (confirm('Are you sure you want to reset ALL data? This cannot be undone!')) {
            if (confirm('This will delete all expenses, budget, and settings. Are you absolutely sure?')) {
                this.expenses = [];
                this.monthlyBudget = 0;
                this.achievements = {
                    firstExpense: false,
                    tenExpenses: false,
                    fiftyExpenses: false,
                    budgetSet: false,
                    weekStreak: false
                };
                localStorage.removeItem('expense-tracker-data');
                localStorage.removeItem('expense-tracker-budget');
                localStorage.removeItem('expense-tracker-achievements');
                this.updateUI();
                this.updateCharts();
                this.updateAnalytics();
                this.updateBudgetDisplay();
                document.getElementById('budgetSetup').style.display = 'flex';
                document.getElementById('budgetDisplay').style.display = 'none';
                this.showToast('All data has been reset', 'warning');
            }
        }
    }
    
    /**
     * Clear the expense form
     */
    clearForm() {
        document.getElementById('expenseForm').reset();
    }
    
    /**
     * Format amount input with proper decimal places
     */
    formatAmountInput(input) {
        let value = input.value;
        
        // Remove any non-numeric characters except decimal point
        value = value.replace(/[^0-9.]/g, '');
        
        // Ensure only one decimal point
        const parts = value.split('.');
        if (parts.length > 2) {
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        
        // Limit decimal places to 2
        if (parts[1] && parts[1].length > 2) {
            value = parts[0] + '.' + parts[1].substring(0, 2);
        }
        
        input.value = value;
    }
    
    /**
     * Format currency for display
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-ZM', {
            style: 'currency',
            currency: 'ZMW',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount).replace('ZMW', '').trim() + ' ZMW';
    }
    
    /**
     * Format date for display
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            return 'Today';
        } else if (diffDays === 2) {
            return 'Yesterday';
        } else if (diffDays <= 7) {
            return `${diffDays - 1} days ago`;
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
            });
        }
    }
    
    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    
    /**
     * Export expenses to CSV
     */
    exportToCSV() {
        if (this.expenses.length === 0) {
            this.showToast('No expenses to export.', 'warning');
            return;
        }
        
        const headers = ['Date', 'Description', 'Category', 'Amount (ZMW)'];
        const csvContent = [
            headers.join(','),
            ...this.expenses.map(expense => [
                new Date(expense.date).toLocaleDateString(),
                `"${expense.description.replace(/"/g, '""')}"`,
                expense.category,
                expense.amount.toFixed(2)
            ].join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.showToast('CSV exported successfully!', 'success');
    }
    
    /**
     * Toggle between light and dark theme
     */
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('expense-tracker-theme', newTheme);
        
        // Update theme toggle icon
        const themeIcon = document.querySelector('#themeToggle i');
        themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        
        // Update chart legend colors
        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();
        
        if (this.chart) {
            this.chart.options.plugins.legend.labels.color = textColor;
            this.chart.update('none');
        }
        
        if (this.trendChart) {
            this.trendChart.options.plugins.legend.labels.color = textColor;
            this.trendChart.options.scales.y.ticks.color = textColor;
            this.trendChart.options.scales.x.ticks.color = textColor;
            this.trendChart.update('none');
        }
    }
    
    /**
     * Load theme from localStorage
     */
    loadTheme() {
        const savedTheme = localStorage.getItem('expense-tracker-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        const themeIcon = document.querySelector('#themeToggle i');
        themeIcon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    /**
     * Save expenses to localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem('expense-tracker-data', JSON.stringify(this.expenses));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            this.showError('Failed to save data. Please check your browser settings.');
        }
    }
    
    /**
     * Load expenses from localStorage
     */
    loadFromStorage() {
        try {
            const savedData = localStorage.getItem('expense-tracker-data');
            if (savedData) {
                this.expenses = JSON.parse(savedData);
                
                // Ensure all expenses have required properties (for backward compatibility)
                this.expenses = this.expenses.map(expense => ({
                    id: expense.id || Date.now().toString(),
                    description: expense.description || 'Unknown',
                    amount: expense.amount || 0,
                    category: expense.category || 'Other',
                    date: expense.date || new Date().toISOString(),
                    timestamp: expense.timestamp || Date.now()
                }));
                
                // Sort by timestamp (newest first)
                this.expenses.sort((a, b) => b.timestamp - a.timestamp);
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            this.expenses = [];
        }
    }
}

// Initialize the expense tracker when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.expenseTracker = new ExpenseTracker();
});

// Add some demo data for first-time users (optional)
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.expenseTracker && window.expenseTracker.expenses.length === 0) {
            // Check if user wants demo data
            const addDemo = confirm('Welcome to Expense Tracker! Would you like to add some sample expenses to get started?');
            
            if (addDemo) {
                const demoExpenses = [
                    {
                        id: 'demo1',
                        description: 'Grocery shopping at Shoprite',
                        amount: 250.50,
                        category: 'Food',
                        date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                        timestamp: Date.now() - 86400000
                    },
                    {
                        id: 'demo2',
                        description: 'Bus fare to work',
                        amount: 15.00,
                        category: 'Transport',
                        date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                        timestamp: Date.now() - 172800000
                    },
                    {
                        id: 'demo3',
                        description: 'Electricity bill payment',
                        amount: 180.75,
                        category: 'Bills',
                        date: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
                        timestamp: Date.now() - 259200000
                    }
                ];
                
                window.expenseTracker.expenses = demoExpenses;
                window.expenseTracker.saveToStorage();
                window.expenseTracker.updateUI();
                window.expenseTracker.updateCharts();
                window.expenseTracker.updateAnalytics();
                window.expenseTracker.showToast('Demo expenses added! You can delete them anytime.', 'success');
            }
        }
    }, 1000);
});
