// src/types/index.ts

export interface User {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    phone: string;
    isActivated: boolean;
    walletBalance: number;
    totalWithdrawn: number;
    totalEarnings: number;
    referralCode: string;
    referredBy: string;
    referrals: string[];
    referralEarnings: number;
    createdAt: number;
    isAdmin?: boolean;
}

export interface Task {
    id: string;
    title: string;
    description: string;
    reward: number;
    type: 'daily' | 'premium' | 'video' | 'survey';
    difficulty: 'easy' | 'medium' | 'hard';
    timeInMinutes: number;
    icon: string;
    isActive: boolean;
    isPremium: boolean;
    createdAt: number;
}

export interface Withdrawal {
    id: string;
    userId: string;
    amount: number;
    phoneNumber: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    requestDate: Date;
    processedDate?: Date;
}

export interface DashboardStats {
    totalUsers: number;
    activeUsers: number;
    pendingWithdrawals: number;
    totalPayouts: number;
    totalEarnings: number;
    tasksCompleted: number;
    activeTasks: number;
    newUsersToday: number;
}