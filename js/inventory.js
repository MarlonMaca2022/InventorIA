/**
 * inventory.js
 * 
 * Maneja la lógica de productos, categorías y movimientos de stock.
 * Se apoya en Storage para la persistencia.
 */

const Inventory = {
    // --- Gestión de Productos ---

    getProducts: () => Storage.getData(STORAGE_KEYS.PRODUCTS),

    saveProduct: (productData) => {
        const products = Inventory.getProducts();

        if (productData.id) {
            // Editar existente
            const index = products.findIndex(p => p.id === productData.id);
            if (index !== -1) {
                products[index] = { ...products[index], ...productData };
            }
        } else {
            // Crear nuevo
            const newProduct = {
                ...productData,
                id: Date.now(),
                stock: Number(productData.initialStock) || 0,
                createdAt: new Date().toISOString()
            };
            products.push(newProduct);
        }

        Storage.setData(STORAGE_KEYS.PRODUCTS, products);
        return { success: true };
    },

    deleteProduct: (id) => {
        let products = Inventory.getProducts();
        products = products.filter(p => p.id !== id);
        Storage.setData(STORAGE_KEYS.PRODUCTS, products);
        return { success: true };
    },

    // --- Gestión de Movimientos ---

    getMovements: () => Storage.getData(STORAGE_KEYS.MOVEMENTS),

    /**
     * Registra una entrada o salida y actualiza el stock automáticamente.
     */
    registerMovement: (movementData) => {
        const { productId, quantity, type, reason } = movementData;
        const products = Inventory.getProducts();
        const productIndex = products.findIndex(p => p.id === Number(productId));

        if (productIndex === -1) return { success: false, message: 'Producto no encontrado' };

        const product = products[productIndex];
        const qty = Number(quantity);

        // Validar salida si no hay stock suficiente
        if (type === 'Salida' && product.stock < qty) {
            return { success: false, message: 'Stock insuficiente' };
        }

        // Actualizar stock
        if (type === 'Entrada') {
            product.stock += qty;
        } else {
            product.stock -= qty;
        }

        // Guardar producto actualizado
        products[productIndex] = product;
        Storage.setData(STORAGE_KEYS.PRODUCTS, products);

        // Registrar en historial
        const movements = Inventory.getMovements();
        const newMovement = {
            id: Date.now(),
            productId: product.id,
            productName: product.name,
            quantity: qty,
            type, // 'Entrada' o 'Salida'
            reason,
            date: new Date().toLocaleString(),
            user: Storage.getCurrentSession().username
        };
        movements.unshift(newMovement); // Agregar al inicio para ver los más recientes primero
        Storage.setData(STORAGE_KEYS.MOVEMENTS, movements);

        return { success: true };
    },

    // --- Categorías ---
    getCategories: () => Storage.getData(STORAGE_KEYS.CATEGORIES),

    addCategory: (name) => {
        const categories = Inventory.getCategories();
        const trimmedName = name.trim();
        if (!trimmedName) return { success: false, message: 'El nombre no puede estar vacío' };
        if (categories.includes(trimmedName)) return { success: false, message: 'La categoría ya existe' };

        categories.push(trimmedName);
        Storage.setData(STORAGE_KEYS.CATEGORIES, categories);
        return { success: true };
    },

    deleteCategory: (name) => {
        const products = Inventory.getProducts();
        const isInUse = products.some(p => p.category === name);

        if (isInUse) {
            return { success: false, message: 'No se puede eliminar una categoría que está siendo usada por productos' };
        }

        let categories = Inventory.getCategories();
        categories = categories.filter(c => c !== name);
        Storage.setData(STORAGE_KEYS.CATEGORIES, categories);
        return { success: true };
    },

    // --- Estadísticas ---
    getStats: () => {
        const products = Inventory.getProducts();
        const movements = Inventory.getMovements();

        return {
            totalProducts: products.length,
            lowStock: products.filter(p => p.stock <= (p.minStock || 5)).length,
            totalMovements: movements.length,
            recentMovements: movements.slice(0, 5)
        };
    }
};
