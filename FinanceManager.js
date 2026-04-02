export class FinanceManager {
    constructor() {
        this.balance = parseFloat(localStorage.getItem('bin4e_balance')) || 0;
        this.history = JSON.parse(localStorage.getItem('bin4e_history')) || [];
    }

    addEntry(amount, description, type) {
        const entry = {
            amount: amount,
            desc: description,
            type: type, // 'loss' or 'gain'
            time: new Date().toLocaleTimeString()
        };

        this.balance += amount;
        this.history.push(entry);

        // Save to LocalStorage
        localStorage.setItem('bin4e_balance', this.balance);
        localStorage.setItem('bin4e_history', JSON.stringify(this.history));

        // If we are currently on the finance page, update the UI
        this.updateUI();
    }

    updateUI() {
        const logContainer = document.getElementById('financeLog');
        const balanceDisplay = document.getElementById('totalBalance');
        if (!logContainer) return;

        logContainer.innerHTML = this.history.map(item => `
            <div class="log-line ${item.type}">
                [${item.time}] ${item.desc}: ${item.amount > 0 ? '+' : ''}$${item.amount.toFixed(2)}
            </div>
        `).join('');

        balanceDisplay.innerText = this.balance.toFixed(2);
        
        // Auto-scroll to bottom
        logContainer.scrollTop = logContainer.scrollHeight;
    }
}