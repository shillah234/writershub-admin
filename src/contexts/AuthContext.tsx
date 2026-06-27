import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase/config';
import { User, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

interface AuthContextType {
    user: User | null;
    isAdmin: boolean;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log("🔄 AuthProvider mounted - setting up auth listener");
        
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            console.log("🔄 Auth state changed");
            console.log("👤 Current user UID:", currentUser?.uid);
            console.log("👤 Current user email:", currentUser?.email);
            
            setUser(currentUser);
            
            if (currentUser) {
                try {
                    console.log("📄 Fetching user document for:", currentUser.uid);
                    const userDocRef = doc(db, 'users', currentUser.uid);
                    const userDoc = await getDoc(userDocRef);
                    
                    console.log("📄 Document exists:", userDoc.exists());
                    
                    if (userDoc.exists()) {
                        const userData = userDoc.data();
                        console.log("📄 Full user data:", JSON.stringify(userData, null, 2));
                        console.log("🔑 isAdmin value:", userData?.isAdmin);
                        console.log("🔑 isAdmin type:", typeof userData?.isAdmin);
                        console.log("🔑 isAdmin === true:", userData?.isAdmin === true);
                        
                        // Check if isAdmin is a string "true" vs boolean true
                        if (userData?.isAdmin === true || userData?.isAdmin === "true") {
                            console.log("✅ User IS an admin!");
                            setIsAdmin(true);
                        } else {
                            console.log("❌ User is NOT an admin");
                            setIsAdmin(false);
                        }
                    } else {
                        console.log("❌ User document does NOT exist in Firestore!");
                        setIsAdmin(false);
                    }
                } catch (error) {
                    console.error('❌ Error checking admin status:', error);
                    setIsAdmin(false);
                }
            } else {
                console.log("👤 No user logged in");
                setIsAdmin(false);
            }
            
            setLoading(false);
            console.log("⏹️ Auth state processing complete - loading:", false);
        });
        
        return () => {
            console.log("🔄 Cleaning up auth listener");
            unsubscribe();
        };
    }, []);

    const login = async (email: string, password: string) => {
        console.log("🔐 Login function called with email:", email);
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            console.log("✅ Login successful! User UID:", result.user.uid);
        } catch (error) {
            console.error("❌ Login error:", error);
            throw error;
        }
    };

    const logout = async () => {
        console.log("🚪 Logout function called");
        await signOut(auth);
        setUser(null);
        setIsAdmin(false);
        console.log("✅ Logout complete");
    };

    return (
        <AuthContext.Provider value={{ user, isAdmin, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};