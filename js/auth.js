/**
 * auth.js
 * 
 * Maneja el inicio de sesión, cierre de sesión y protección de rutas.
 */

const Auth = {
    /**
     * Intenta iniciar sesión con el usuario y contraseña proporcionados.
     */
    login: (username, password) => {
        console.log('Intentando buscar usuario:', username);
        const users = Storage.getUsers();
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            console.log('Usuario encontrado, guardando sesión...');
            // Guardamos solo los datos necesarios en la sesión (sin password)
            const sessionData = {
                id: user.id,
                username: user.username,
                role: user.role,
                name: user.name
            };
            Storage.setSession(sessionData);
            return { success: true, user: sessionData };
        }
        console.warn('Usuario no encontrado o clave incorrecta');
        return { success: false, message: 'Usuario o contraseña incorrectos' };
    },

    /**
     * Cierra la sesión actual y redirige al login.
     */
    logout: () => {
        console.log('Cerrando sesión...');
        Storage.clearSession();
        window.location.href = 'index.html';
    },

    /**
     * Verifica si hay una sesión activa. 
     * Si no la hay y estamos en una página protegida, redirige al login.
     */
    checkAuth: () => {
        const session = Storage.getCurrentSession();
        const pathname = window.location.pathname.toLowerCase();

        // Detección más robusta para entornos locales (file://)
        // Cubre: index.html, carpeta raíz /, o nada si el navegador lo oculta
        const isLoginPage = pathname.endsWith('index.html') ||
            pathname.endsWith('/') ||
            pathname === '' ||
            pathname.split('/').pop() === '';

        console.log('Verificando sesión:', { session, pathname, isLoginPage });

        if (!session && !isLoginPage) {
            console.warn('Sin sesión detectada, redirigiendo a login...');
            window.location.href = 'index.html';
        } else if (session && isLoginPage) {
            console.log('Sesión activa detectada en login, redirigiendo a dashboard...');
            window.location.href = 'dashboard.html';
        }
        return session;
    },

    /**
     * Verifica si el usuario tiene rol de administrador.
     */
    isAdmin: () => {
        const session = Storage.getCurrentSession();
        return session && session.role === 'admin';
    }
};
