/**
 * users.js
 * 
 * Maneja la lógica de creación, edición y eliminación de usuarios.
 * Solo accesible por el administrador.
 */

const UserMgmt = {
    getUsers: () => Storage.getData(STORAGE_KEYS.USERS),

    /**
     * Guarda un usuario (crea uno nuevo o actualiza uno existente).
     */
    saveUser: (userData) => {
        const users = UserMgmt.getUsers();

        if (userData.id) {
            // Editar existente
            const index = users.findIndex(u => u.id === userData.id);
            if (index !== -1) {
                // Si la contraseña viene vacía, conservamos la anterior
                const password = userData.password || users[index].password;
                users[index] = { ...users[index], ...userData, password };
            }
        } else {
            // Crear nuevo
            const newUser = {
                ...userData,
                id: Date.now(),
                // Password por defecto si no se ingresa
                password: userData.password || '123'
            };

            // Verificar si el username ya existe
            if (users.some(u => u.username === newUser.username)) {
                return { success: false, message: 'El nombre de usuario ya existe' };
            }

            users.push(newUser);
        }

        Storage.setData(STORAGE_KEYS.USERS, users);
        return { success: true };
    },

    /**
     * Elimina un usuario.
     */
    deleteUser: (id) => {
        const session = Storage.getCurrentSession();
        const users = UserMgmt.getUsers();

        // No permitir borrarse a sí mismo
        if (Number(id) === session.id) {
            return { success: false, message: 'No puedes eliminar tu propio usuario' };
        }

        // No permitir dejar el sistema sin administradores
        const userToDelete = users.find(u => u.id === Number(id));
        const admins = users.filter(u => u.role === 'admin');

        if (userToDelete.role === 'admin' && admins.length <= 1) {
            return { success: false, message: 'No puedes eliminar el último administrador del sistema' };
        }

        const filteredUsers = users.filter(u => u.id !== Number(id));
        Storage.setData(STORAGE_KEYS.USERS, filteredUsers);
        return { success: true };
    }
};
