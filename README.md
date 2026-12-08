# NexusMarket - Modern E-Commerce & Smart Shopping Platform

NexusMarket is a feature-rich, professional, fully responsive e-commerce web application built using **HTML5, CSS3, and Vanilla JavaScript**. It simulates a real-world commercial shopping platform complete with advanced product search, dynamic filtering, a shopping cart with real-time budget integration, multi-retailer price comparisons, user dashboard, spending analytics, and full dark/light theme persistence.

---

## 🚀 Key Features

1. **E-Commerce Homepage**: Hero promotional slider, quick category navigation, featured products, and special discount deals.
2. **Extensive Product Catalog**: 40+ realistic demo products across 14 categories with ratings, pricing, stock badges, and specs.
3. **Powerful Search & Filtering**: Dynamic search by name/brand/category, price range filters, rating filters, and multi-criteria sorting.
4. **Product Details View**: Image galleries, specifications, similar product recommendations, and quantity selectors.
5. **Shopping Cart & LocalStorage**: Fully persistent cart with subtotal calculation, delivery estimates, and quantity adjustment.
6. **Wishlist System**: Save favorite products with instant localStorage persistence.
7. **Price Comparison System**: Compare product prices across simulated external retailers with shipping costs and delivery estimates (`comparison.js`).
8. **Budget Planner (`budget.js`)**: Configure monthly income, expenses, and savings targets with automatic remaining money calculations.
9. **Spending Guide**: Educational breakdown comparing user planned spending with recommended general percentage ranges.
10. **Shopping Budget Check**: Real-time progress bar integrating cart totals with the user's shopping budget and visual alerts when exceeded.
11. **User Dashboard & Analytics**: Profile management, order history, shopping expenditure analytics, and recently viewed items.
12. **Dark / Light Mode**: Seamless theme switching with smooth transitions and LocalStorage persistence.
13. **Responsive Design**: Mobile-friendly navigation, grids, and touch-optimized layout.

---

## 🛠️ Technology Stack

- **HTML5**: Semantic markup and accessibility structure.
- **CSS3**: Modern variables, CSS Grid, Flexbox, keyframe animations, and dark mode support.
- **Vanilla JavaScript**: Modular architecture (`app.js`, `products.js`, `budget.js`, `comparison.js`) without external frontend frameworks.
- **LocalStorage**: Client-side data persistence for cart, wishlist, budget, and orders.

---

## 📂 Project Structure

```text
├── index.html        # Main HTML markup and UI containers
├── style.css         # Complete design system and responsive styles
├── app.js            # Core application controller and view router
├── products.js       # 40+ detailed demo products and categories
├── budget.js         # Budget planner and spending guide module
├── comparison.js     # Retailer price comparison module
└── README.md         # Project documentation
```

---

## ⚙️ How to Run

No backend server or build step required!
1. Download or clone all project files into a local folder.
2. Open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge).
