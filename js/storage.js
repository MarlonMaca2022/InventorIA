/**
 * storage.js
 * 
 * Este archivo se encarga de toda la interacción con LocalStorage.
 * Centralizamos aquí las funciones para guardar, obtener y limpiar datos
 * para mantener el código organizado.
 */

const STORAGE_KEYS = {
    USERS: 'inventoria_users',
    SESSION: 'inventoria_session',
    PRODUCTS: 'inventoria_products',
    CATEGORIES: 'inventoria_categories',
    MOVEMENTS: 'inventoria_movements'
};

/**
 * Inicializa los datos básicos si no existen en LocalStorage.
 * Crea un usuario administrador por defecto para poder entrar.
 */
function initDatabase() {
    // Si no hay usuarios, creamos el admin por defecto
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        const initialUsers = [
            {
                id: Date.now(),
                username: 'admin',
                password: '123', // En una app real esto debería estar encriptado
                role: 'admin',
                name: 'Administrador Principal'
            },
            {
                id: Date.now() + 1,
                username: 'empleado',
                password: '123',
                role: 'empleado',
                name: 'Empleado de Prueba'
            }
        ];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialUsers));
    }

    // Inicializar otras listas vacías si no existen
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(['General', 'Electrónica', 'Alimentos']));
    }
    if (!localStorage.getItem(STORAGE_KEYS.MOVEMENTS)) {
        localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify([]));
    }
}

// Funciones auxiliares para obtener y guardar datos
const Storage = {
    getData: (key) => JSON.parse(localStorage.getItem(key)) || [],
    setData: (key, data) => localStorage.setItem(key, JSON.stringify(data)),
    
    getUsers: () => Storage.getData(STORAGE_KEYS.USERS),
    saveUser: (user) => {
        const users = Storage.getUsers();
        users.push(user);
        Storage.setData(STORAGE_KEYS.USERS, users);
    },
    
    getCurrentSession: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION)),
    setSession: (user) => localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user)),
    clearSession: () => localStorage.removeItem(STORAGE_KEYS.SESSION)
};

// Ejecutar inicialización al cargar el script
initDatabase();
