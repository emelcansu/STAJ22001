import { useState } from 'react';
import { authService } from '../services/authService';
import '../styles/login.css';

function LoginPage({ onLogin }) {
    const [username, setUsername] =
        useState('');

    const [password, setPassword] =
        useState('');

    const [error, setError] =
        useState('');

    const [loading, setLoading] =
        useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!username.trim() || !password) {
            setError(
                'Kullanıcı adı ve şifre zorunludur.'
            );
            return;
        }

        try {
            setLoading(true);

            const user = await authService.login(
                username.trim(),
                password
            );

            onLogin(user);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Kullanıcı adı veya şifre hatalı.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-left">
                <div className="login-brand">
                    <span>B</span>

                    <div>
                        <strong>Banka</strong>
                        <small>Çağrı Merkezi</small>
                    </div>
                </div>

                <div className="login-description">
                    <h1>
                        Talep ve Çağrı Merkezi Yönetim Sistemi
                    </h1>

                    <p>
                        Müşteri taleplerini güvenli ve düzenli
                        şekilde yönetin.
                    </p>
                </div>
            </div>

            <div className="login-right">
                <form
                    className="login-card"
                    onSubmit={handleSubmit}
                >
                    <div className="login-card-header">
                        <h2>Oturum Aç</h2>

                        <p>
                            Devam etmek için kullanıcı
                            bilgilerinizi girin.
                        </p>
                    </div>

                    <div className="login-form-group">
                        <label>Kullanıcı adı</label>

                        <input
                            type="text"
                            value={username}
                            onChange={(event) =>
                                setUsername(event.target.value)
                            }
                            placeholder="Kullanıcı adınızı girin"
                            autoComplete="username"
                        />
                    </div>

                    <div className="login-form-group">
                        <label>Şifre</label>

                        <input
                            type="password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            placeholder="Şifrenizi girin"
                            autoComplete="current-password"
                        />
                    </div>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading
                            ? 'Giriş yapılıyor...'
                            : 'Giriş Yap'}
                    </button>

                    <div className="login-help">
                        Yetkisiz erişim girişimleri kayıt altına
                        alınır.
                    </div>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;