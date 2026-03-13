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
        localStorage.setItem('admin', JSON.stringify(admin));
        localStorage.setItem('token', token);
        localStorage.setItem('isAdmin', 'true');
        localStorage.removeItem('student');
        set({ student: admin, token, isAdmin: true });
    },

    logout: () => {
        localStorage.removeItem('student');
        localStorage.removeItem('admin');
        localStorage.removeItem('token');
        localStorage.removeItem('isAdmin');
        set({ student: null, token: null, isAdmin: false });
    }
}));
