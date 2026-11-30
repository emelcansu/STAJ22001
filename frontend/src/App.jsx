import { useEffect, useState } from 'react';
import { authService } from './services/authService';
import LoginPage from './pages/LoginPage';
import CallCenterApp from './CallCenterApp';

function App() {
    const [currentUser, setCurrentUser] =
        useState(null);

    const [checkingSession, setCheckingSession] =
        useState(true);

    useEffect(() => {
        const checkSession = async () => {
            try {
                const user =
                    await authService.getCurrentUser();

                setCurrentUser(user);
            } catch {
                setCurrentUser(null);
            } finally {
                setCheckingSession(false);
            }
        };

        checkSession();
    }, []);

    const handleLogin = (user) => {
        setCurrentUser(user);
    };

    const handleLogout = async () => {
        try {
            await authService.logout();
        } finally {
            setCurrentUser(null);
        }
    };

    if (checkingSession) {
        return (
            <div className="auth-loading">
                Oturum kontrol ediliyor...
            </div>
        );
    }

    if (!currentUser) {
        return (
            <LoginPage
                onLogin={handleLogin}
            />
        );
    }

    return (
        <CallCenterApp
            currentUser={currentUser}
            onLogout={handleLogout}
        />
    );
}

export default App;