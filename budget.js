/* ==========================================
   NEXUSMARKET BUDGET PLANNER & SPENDING GUIDE MODULE
   ================================---------- */

class BudgetManager {
    constructor() {
        this.loadBudget();
    }

    loadBudget() {
        const saved = localStorage.getItem('nexus_budget');
        if (saved) {
            try {
                this.budget = JSON.parse(saved);
            } catch(e) {
                this.getDefaultBudget();
            }
        } else {
            this.getDefaultBudget();
        }
    }

    getDefaultBudget() {
        this.budget = {
            income: 3500,
            housing: 1100,
            food: 450,
            transport: 250,
            entertainment: 150,
            shopping: 350,
            savings: 600,
            other: 200
        };
        this.saveBudget();
    }

    saveBudget() {
        localStorage.setItem('nexus_budget', JSON.stringify(this.budget));
    }

    updateBudget(newValues) {
        this.budget = { ...this.budget, ...newValues };
        this.saveBudget();
    }

    calculateMetrics() {
        const income = Number(this.budget.income) || 0;
        const housing = Number(this.budget.housing) || 0;
        const food = Number(this.budget.food) || 0;
        const transport = Number(this.budget.transport) || 0;
        const entertainment = Number(this.budget.entertainment) || 0;
        const shopping = Number(this.budget.shopping) || 0;
        const savings = Number(this.budget.savings) || 0;
        const other = Number(this.budget.other) || 0;

        const totalExpenses = housing + food + transport + entertainment + shopping + savings + other;
        const remaining = income - totalExpenses;
        const spentPercentage = income > 0 ? Math.round(((totalExpenses - savings) / income) * 100) : 0;

        return {
            income,
            housing,
            food,
            transport,
            entertainment,
            shopping,
            savings,
            other,
            totalExpenses,
            remaining,
            spentPercentage
        };
    }

    getSpendingGuidelines() {
        // General educational guidelines (percentages of income)
        return {
            housing: { min: 25, max: 35, label: "Housing" },
            food: { min: 10, max: 15, label: "Food & Groceries" },
            transport: { min: 10, max: 15, label: "Transportation" },
            entertainment: { min: 5, max: 10, label: "Entertainment" },
            shopping: { min: 5, max: 15, label: "Shopping" },
            savings: { min: 15, max: 25, label: "Savings & Investments" },
            other: { min: 5, max: 10, label: "Other Expenses" }
        };
    }

    compareWithGuide() {
        const metrics = this.calculateMetrics();
        const income = metrics.income;
        const guidelines = this.getSpendingGuidelines();
        const comparison = {};

        for (const [key, range] of Object.entries(guidelines)) {
            const amount = metrics[key] || 0;
            const userPct = income > 0 ? Math.round((amount / income) * 100) : 0;
            let status = 'optimal';
            let message = 'Within recommended educational range.';

            if (userPct < range.min) {
                status = 'below';
                message = `Below recommended guideline (${range.min}-${range.max}%).`;
            } else if (userPct > range.max) {
                status = 'above';
                message = `Above recommended guideline (${range.min}-${range.max}%). Consider adjusting.`;
            }

            comparison[key] = {
                amount,
                userPct,
                min: range.min,
                max: range.max,
                label: range.label,
                status,
                message
            };
        }
        return comparison;
    }
}

const budgetManager = new BudgetManager();