import { create } from 'zustand';

// Helper: read a flag persisted independently of the student/admin object
const getStoredIsAdmin = () => localStorage.getItem('isAdmin') === 'true';

export const useAuth = create((set) => ({
    // Restore all state from localStorage on first load
    student: JSON.parse(localStorage.getItem('student') || localStorage.getItem('admin') || 'null'),
    token: localStorage.getItem('token') || null,
    isAdmin: getStoredIsAdmin(),

    setStudentLogin: (student, token) => {
        localStorage.setItem('student', JSON.stringify(student));
        localStorage.setItem('token', token);
        localStorage.setItem('isAdmin', 'false');
        localStorage.removeItem('admin');
        set({ student, token, isAdmin: false });
    },

    setAdminLogin: (admin, token) => {
        // Decode role from the token to store correctly
        let role = admin.role;
        if (!role) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                role = payload.role;
                if (!role) throw new Error('No role found in token');
            } catch (_) {
                role = 'none'; // Fix: fail securely instead of defaulting to admin
            }
        }
        const adminWithRole = { ...admin, role };
        localStorage.setItem('admin', JSON.stringify(adminWithRole));
        localStorage.setItem('token', token);
        localStorage.setItem('isAdmin', 'true');
        localStorage.removeItem('student');
        set({ student: adminWithRole, token, isAdmin: true });
    },

    logout: () => {
        localStorage.removeItem('student');
        localStorage.removeItem('admin');
        localStorage.removeItem('token');
        localStorage.removeItem('isAdmin');
        set({ student: null, token: null, isAdmin: false });
    }
}));
