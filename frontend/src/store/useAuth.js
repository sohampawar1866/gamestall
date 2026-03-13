import { create } from 'zustand';

export const useAuth = create((set) => ({
    student: JSON.parse(localStorage.getItem('student') || 'null'),
    token: localStorage.getItem('token') || null,
    isAdmin: false,

    setStudentLogin: (student, token) => {
        localStorage.setItem('student', JSON.stringify(student));
        localStorage.setItem('token', token);
        set({ student, token, isAdmin: false });
    },

    setAdminLogin: (admin, token) => {
        localStorage.setItem('admin', JSON.stringify(admin));
        localStorage.setItem('token', token);
        set({ student: admin, token, isAdmin: true });
    },

    logout: () => {
        localStorage.removeItem('student');
        localStorage.removeItem('admin');
        localStorage.removeItem('token');
        set({ student: null, token: null, isAdmin: false });
    }
}));
