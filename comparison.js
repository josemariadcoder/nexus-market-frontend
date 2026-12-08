/* ==========================================
   NEXUSMARKET PRICE COMPARISON & EXTERNAL SEARCH MODULE
   ================================---------- */

class PriceComparisonModule {
    constructor() {
        // Simulated external retailers for price comparisons
        this.retailers = [
            { name: "Store A (NexusDirect)", shippingFreeThreshold: 50, baseMultiplier: 1.0, rating: 4.8 },
            { name: "Store B (MegaMarket)", shippingFreeThreshold: 100, baseMultiplier: 1.03, rating: 4.6 },
            { name: "Store C (ValueCart)", shippingFreeThreshold: 75, baseMultiplier: 0.98, rating: 4.4 },
            { name: "Store D (GlobalHub)", shippingFreeThreshold: 150, baseMultiplier: 1.05, rating: 4.7 }
        ];
    }

    compareProduct(product) {
        const comparisons = [];
        const basePrice = product.price;

        this.retailers.forEach((retailer, index) => {
            // Generate realistic variations for demo comparison
            const randomVar = (index * 0.03) - 0.03;
            const storePrice = Math.round((basePrice * retailer.baseMultiplier + (index * 5)) * 100) / 100;
            const shippingCost = storePrice >= retailer.shippingFreeThreshold ? 0 : 15.00;
            const totalCost = Math.round((storePrice + shippingCost) * 100) / 100;
            const deliveryDays = index === 0 ? "1-2 Days" : (index === 1 ? "3-5 Days" : "2-4 Days");

            comparisons.push({
                store: retailer.name,
                price: storePrice,
                shipping: shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`,
                shippingNum: shippingCost,
                delivery: deliveryDays,
                stock: product.stock ? "In Stock" : "Limited",
                rating: retailer.rating,
                total: totalCost
            });
        });

        // Sort by total cost ascending
        comparisons.sort((a, b) => a.total - b.total);
        return comparisons;
    }

    openComparisonModal(productId) {
        const product = PRODUCTS.find(p => p.id === productId);
        if (!product) return;

        const comparisons = this.compareProduct(product);
        const modalBody = document.getElementById('comparison-modal-body');

        let html = `
            <div style="display: flex; gap: 1.5rem; align-items: center; margin-bottom: 2rem; background: var(--bg-subtle); padding: 1.25rem; border-radius: var(--radius-md);">
                <img src="${product.image}" alt="${product.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: var(--radius-sm);" onerror="this.onerror=null;this.src=app.getFallbackImage(this.alt);">
                <div>
                    <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.25rem;">${product.name}</h3>
                    <p style="color: var(--text-muted); font-size: 0.9rem;">NexusMarket Base Price: <strong>$${product.price.toFixed(2)}</strong></p>
                </div>
            </div>
            <p style="font-size: 0.85rem; color: var(--text-light); font-style: italic; margin-bottom: 1.5rem;">
                * Note: The prices shown below are simulated comparison data from demo external retailers for demonstration purposes.
            </p>
            <div class="comparison-table-wrapper">
                <table class="comparison-table">
                    <thead>
                        <tr>
                            <th>Retailer / Store</th>
                            <th>Price</th>
                            <th>Shipping</th>
                            <th>Delivery</th>
                            <th>Stock</th>
                            <th>Rating</th>
                            <th>Total Cost</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        comparisons.forEach((item, index) => {
            const isBest = index === 0;
            html += `
                <tr ${isBest ? 'style="background: var(--primary-light); font-weight: 600;"' : ''}>
                    <td>${item.store} ${isBest ? '<span style="background: var(--primary); color: #fff; font-size: 0.7rem; padding: 0.15rem 0.4rem; border-radius: var(--radius-full); margin-left: 0.5rem;">Best Value</span>' : ''}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>${item.shipping}</td>
                    <td>${item.delivery}</td>
                    <td>${item.stock}</td>
                    <td><i class="fa-solid fa-star" style="color: var(--accent);"></i> ${item.rating}</td>
                    <td><strong>$${item.total.toFixed(2)}</strong></td>
                    <td>
                        <button class="btn btn-outline btn-sm" onclick="app.showToast('Redirecting to external retailer demo...', 'success')">
                            Visit Store <i class="fa-solid fa-external-link-alt"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;

        modalBody.innerHTML = html;
        document.getElementById('comparison-modal').classList.add('open');
    }

    closeModal() {
        document.getElementById('comparison-modal').classList.remove('open');
    }
}

const comparison = new PriceComparisonModule();