class CoffeeModule {
    static #instance = null;
    #orders = [];

    constructor() {
        if (CoffeeModule.#instance) {
            return CoffeeModule.#instance;
        }
        CoffeeModule.#instance = this;
    }

    static getInstance() {
        if (!CoffeeModule.#instance) {
            CoffeeModule.#instance = new CoffeeModule();
        }
        return CoffeeModule.#instance;
    }

    addOrder(order) {
        this.#orders.push(order);
        return `Order added: ${order.description}`;
    }

    getOrders() {
        return [...this.#orders];
    }

    clearOrders() {
        this.#orders = [];
        return "All orders cleared";
    }

    getOrderCount() {
        return this.#orders.length;
    }
}

function logDecorator(fn) {
    return function(...args) {
        const timestamp = new Date().toLocaleTimeString();
        const logElement = document.getElementById('consoleLog');
        
        const beforeLog = document.createElement('div');
        beforeLog.className = 'log-entry log-info';
        beforeLog.textContent = `[${timestamp}] Calling ${fn.name} with arguments: ${JSON.stringify(args)}`;
        logElement.appendChild(beforeLog);
        
        const result = fn.apply(this, args);
        
        const afterLog = document.createElement('div');
        afterLog.className = 'log-entry log-success';
        afterLog.textContent = `[${timestamp}] ${fn.name} returned: ${result}`;
        logElement.appendChild(afterLog);
        
        logElement.scrollTop = logElement.scrollHeight;
        console.log(`[${timestamp}] ${fn.name} called with:`, args, 'returned:', result);
        
        return result;
    };
}

class OldPrinter {
    printOld(text) {
        console.log(`OLD PRINTER: ${text}`);
        const logElement = document.getElementById('consoleLog');
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry log-warning';
        logEntry.textContent = `OLD PRINTER: ${text}`;
        logElement.appendChild(logEntry);
        logElement.scrollTop = logElement.scrollHeight;
    }
}

class PrinterAdapter {
    constructor(oldPrinter) {
        this.oldPrinter = oldPrinter;
    }

    print(text) {
        this.oldPrinter.printOld(text);
    }
}

class CoffeeFactory {
    static createCoffee(type, size) {
        const baseCoffee = { type, size };
        
        let description = `${size} ${type}`;
        let price = this.calculatePrice(type, size);
        
        const coffee = {
            ...baseCoffee,
            description,
            price,
            timestamp: new Date().toISOString()
        };
        
        const coffeeModule = CoffeeModule.getInstance();
        const decoratedAddOrder = logDecorator(coffeeModule.addOrder.bind(coffeeModule));
        decoratedAddOrder(coffee);
        
        return coffee;
    }

    static calculatePrice(type, size) {
        const basePrices = {
            espresso: 2.5,
            latte: 3.5,
            cappuccino: 3.0,
            americano: 2.0
        };
        
        const sizeMultipliers = {
            small: 0.8,
            medium: 1.0,
            large: 1.2
        };
        
        return basePrices[type] * sizeMultipliers[size];
    }
}

function withMilk(coffee) {
    return {
        ...coffee,
        description: `${coffee.description} with milk`,
        price: coffee.price + 0.5
    };
}

function withSugar(coffee) {
    return {
        ...coffee,
        description: `${coffee.description} with sugar`,
        price: coffee.price + 0.2
    };
}

function withCinnamon(coffee) {
    return {
        ...coffee,
        description: `${coffee.description} with cinnamon`,
        price: coffee.price + 0.3
    };
}

function withWhippedCream(coffee) {
    return {
        ...coffee,
        description: `${coffee.description} with whipped cream`,
        price: coffee.price + 0.7
    };
}

function createCoffeeWithToppings() {
    const type = document.getElementById('coffeeType').value;
    const size = document.getElementById('coffeeSize').value;
    
    let coffee = CoffeeFactory.createCoffee(type, size);
    
    if (document.getElementById('milkTopping').checked) {
        coffee = withMilk(coffee);
    }
    if (document.getElementById('sugarTopping').checked) {
        coffee = withSugar(coffee);
    }
    if (document.getElementById('cinnamonTopping').checked) {
        coffee = withCinnamon(coffee);
    }
    if (document.getElementById('whippedCreamTopping').checked) {
        coffee = withWhippedCream(coffee);
    }
    
    updateOrdersList();
    return coffee;
}

function printAllOrders() {
    const coffeeModule = CoffeeModule.getInstance();
    const orders = coffeeModule.getOrders();
    const printer = new PrinterAdapter(new OldPrinter());
    
    if (orders.length === 0) {
        printer.print("No orders to print");
        return;
    }
    
    printer.print("=== COFFEE ORDERS ===");
    orders.forEach((order, index) => {
        printer.print(`${index + 1}. ${order.description} - $${order.price.toFixed(2)}`);
    });
    printer.print(`Total: ${orders.length} orders`);
}

function clearAllOrders() {
    const coffeeModule = CoffeeModule.getInstance();
    const decoratedClearOrders = logDecorator(coffeeModule.clearOrders.bind(coffeeModule));
    decoratedClearOrders();
    updateOrdersList();
}

function updateOrdersList() {
    const ordersList = document.getElementById('ordersList');
    const coffeeModule = CoffeeModule.getInstance();
    const orders = coffeeModule.getOrders();
    
    ordersList.innerHTML = '';
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<div class="order-item">No orders yet</div>';
        return;
    }
    
    orders.forEach((order, index) => {
        const orderElement = document.createElement('div');
        orderElement.className = 'order-item';
        orderElement.innerHTML = `
            <strong>Order ${index + 1}:</strong> ${order.description}<br>
            <small>Price: $${order.price.toFixed(2)} | Type: ${order.type} | Size: ${order.size}</small>
        `;
        ordersList.appendChild(orderElement);
    });
}

function initApp() {
    document.getElementById('createCoffeeBtn').addEventListener('click', createCoffeeWithToppings);
    document.getElementById('printOrdersBtn').addEventListener('click', printAllOrders);
    document.getElementById('clearOrdersBtn').addEventListener('click', clearAllOrders);
    
    const coffeeModule = CoffeeModule.getInstance();
    const decoratedAddOrder = logDecorator(coffeeModule.addOrder.bind(coffeeModule));
    
    const testOrders = [
        CoffeeFactory.createCoffee('espresso', 'small'),
        CoffeeFactory.createCoffee('latte', 'large')
    ];
    
    updateOrdersList();
    
    const logElement = document.getElementById('consoleLog');
    const welcomeLog = document.createElement('div');
    welcomeLog.className = 'log-entry log-success';
    welcomeLog.textContent = 'Coffee Factory initialized with Singleton pattern!';
    logElement.appendChild(welcomeLog);
}

document.addEventListener('DOMContentLoaded', initApp);