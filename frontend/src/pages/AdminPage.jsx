import { useEffect, useMemo, useState } from 'react';
import { adminUserService } from '../services/adminUserService';
import '../styles/admin.css';

const emptyForm = {
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    roleName: 'AGENT'
};

function normalizeRole(user) {
    return String(
        user?.role?.roleName ||
        user?.role ||
        ''
    )
        .trim()
        .toUpperCase();
}

function roleLabel(role) {
    if (role === 'AGENT') {
        return 'Müşteri Temsilcisi';
    }

    if (role === 'OPERATION') {
        return 'Operasyon Yetkilisi';
    }

    return role || '-';
}

function getErrorMessage(error, fallback) {
    return (
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        fallback
    );
}

export default function AdminPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchText, setSearchText] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [sortType, setSortType] = useState('ROLE');
    const [onlyActive, setOnlyActive] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');

    const [saving, setSaving] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [roleUpdatingId, setRoleUpdatingId] =
        useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const loadUsers = async () => {
        try {
            setLoading(true);
            setError('');

            const data =
                await adminUserService.getUsers();

            setUsers(
                Array.isArray(data)
                    ? data
                    : []
            );
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    'Kullanıcılar alınamadı.'
                )
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const manageableUsers = useMemo(() => {
        const search = searchText
            .trim()
            .toLocaleLowerCase('tr-TR');

        return users
            .filter(
                (user) =>
                    normalizeRole(user) !== 'ADMIN'
            )
            .filter((user) => {
                const role = normalizeRole(user);

                return (
                    roleFilter === 'ALL' ||
                    role === roleFilter
                );
            })
            .filter(
                (user) =>
                    !onlyActive ||
                    Boolean(user.isActive)
            )
            .filter((user) => {
                if (!search) {
                    return true;
                }

                const searchable = [
                    user.firstName,
                    user.lastName,
                    `${user.firstName || ''} ${
                        user.lastName || ''
                    }`,
                    user.username,
                    user.email
                ]
                    .join(' ')
                    .toLocaleLowerCase('tr-TR');

                return searchable.includes(search);
            })
            .sort((first, second) => {
                const firstName =
                    `${first.firstName || ''} ${
                        first.lastName || ''
                    }`;

                const secondName =
                    `${second.firstName || ''} ${
                        second.lastName || ''
                    }`;

                if (sortType === 'NAME') {
                    return firstName.localeCompare(
                        secondName,
                        'tr'
                    );
                }

                const roleCompare = roleLabel(
                    normalizeRole(first)
                ).localeCompare(
                    roleLabel(normalizeRole(second)),
                    'tr'
                );

                return (
                    roleCompare ||
                    firstName.localeCompare(
                        secondName,
                        'tr'
                    )
                );
            });
    }, [
        users,
        searchText,
        roleFilter,
        sortType,
        onlyActive
    ]);

    const agentCount = users.filter(
        (user) =>
            normalizeRole(user) === 'AGENT'
    ).length;

    const operationCount = users.filter(
        (user) =>
            normalizeRole(user) === 'OPERATION'
    ).length;

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value
        }));
    };

    const closeForm = () => {
        if (saving) {
            return;
        }

        setShowForm(false);
        setForm(emptyForm);
        setFormError('');
    };

    const createUser = async (event) => {
        event.preventDefault();
        setFormError('');

        const hasEmptyField = Object
            .values(form)
            .some(
                (value) =>
                    !String(value).trim()
            );

        if (hasEmptyField) {
            setFormError(
                'Bütün alanları doldurun.'
            );
            return;
        }

        if (form.password.length < 6) {
            setFormError(
                'Şifre en az 6 karakter olmalıdır.'
            );
            return;
        }

        try {
            setSaving(true);

            const createdUser =
                await adminUserService.createUser(form);

            setUsers((currentUsers) => [
                createdUser,
                ...currentUsers.filter(
                    (user) =>
                        user.id !== createdUser.id
                )
            ]);

            setShowForm(false);
            setForm(emptyForm);
            setFormError('');
        } catch (err) {
            setFormError(
                getErrorMessage(
                    err,
                    'Kullanıcı oluşturulamadı.'
                )
            );
        } finally {
            setSaving(false);
        }
    };

    const toggleActive = async (user) => {
        const newStatus =
            !Boolean(user.isActive);

        const action = newStatus
            ? 'aktif'
            : 'pasif';

        const approved = window.confirm(
            `${user.firstName} ${user.lastName} ` +
            `${action} yapılsın mı?`
        );

        if (!approved) {
            return;
        }

        try {
            setUpdatingId(user.id);
            setError('');

            const updatedUser =
                await adminUserService
                    .updateActiveStatus(
                        user.id,
                        newStatus
                    );

            setUsers((currentUsers) =>
                currentUsers.map(
                    (currentUser) =>
                        currentUser.id ===
                        updatedUser.id
                            ? updatedUser
                            : currentUser
                )
            );
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    'Kullanıcı durumu güncellenemedi.'
                )
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const changeRole = async (
        user,
        roleName
    ) => {
        const currentRole =
            normalizeRole(user);

        if (currentRole === roleName) {
            return;
        }

        const approved = window.confirm(
            `${user.firstName} ${user.lastName} ` +
            `kullanıcısının rolü ` +
            `${roleLabel(roleName)} olarak ` +
            `değiştirilsin mi?`
        );

        if (!approved) {
            return;
        }

        try {
            setRoleUpdatingId(user.id);
            setError('');

            const updatedUser =
                await adminUserService.updateRole(
                    user.id,
                    roleName
                );

            setUsers((currentUsers) =>
                currentUsers.map(
                    (currentUser) =>
                        currentUser.id ===
                        updatedUser.id
                            ? updatedUser
                            : currentUser
                )
            );
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    'Kullanıcı rolü değiştirilemedi.'
                )
            );
        } finally {
            setRoleUpdatingId(null);
        }
    };

    const deleteUser = async (user) => {
        if (user.isActive) {
            setError(
                'Kullanıcıyı silmeden önce pasif yapın.'
            );
            return;
        }

        const approved = window.confirm(
            `${user.firstName} ${user.lastName} ` +
            `kalıcı olarak silinsin mi? ` +
            `Bu işlem geri alınamaz.`
        );

        if (!approved) {
            return;
        }

        try {
            setDeletingId(user.id);
            setError('');

            await adminUserService.deleteUser(
                user.id
            );

            setUsers((currentUsers) =>
                currentUsers.filter(
                    (currentUser) =>
                        currentUser.id !== user.id
                )
            );
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    'Kullanıcı silinemedi.'
                )
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="admin-page">
            <header className="admin-topbar">
                <div>
                    <h1>Kullanıcı Yönetimi</h1>

                    <p>
                        Müşteri temsilcilerini ve
                        operasyon yetkililerini yönetin.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-primary-button"
                    onClick={() =>
                        setShowForm(true)
                    }
                >
                    ＋ Yeni Kullanıcı
                </button>
            </header>

            <section className="admin-stats">
                <div
                    className={
                        'admin-stat-card ' +
                        'admin-stat-total'
                    }
                >
                    <span>Toplam Personel</span>

                    <strong>
                        {agentCount + operationCount}
                    </strong>
                </div>

                <div
                    className={
                        'admin-stat-card ' +
                        'admin-stat-agent'
                    }
                >
                    <span>Müşteri Temsilcisi</span>

                    <strong>
                        {agentCount}
                    </strong>
                </div>

                <div
                    className={
                        'admin-stat-card ' +
                        'admin-stat-operation'
                    }
                >
                    <span>Operasyon Yetkilisi</span>

                    <strong>
                        {operationCount}
                    </strong>
                </div>
            </section>

            <section className="admin-panel">
                <div className="admin-panel-heading">
                    <div>
                        <h2>Personel Listesi</h2>

                        <p>
                            {manageableUsers.length}{' '}
                            kayıt gösteriliyor
                        </p>
                    </div>

                    <div className="admin-filters">
                        <input
                            type="search"
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(
                                    event.target.value
                                )
                            }
                            placeholder={
                                'İsim, kullanıcı adı ' +
                                'veya e-posta ara'
                            }
                        />

                        <select
                            value={roleFilter}
                            onChange={(event) =>
                                setRoleFilter(
                                    event.target.value
                                )
                            }
                        >
                            <option value="ALL">
                                Tüm roller
                            </option>

                            <option value="AGENT">
                                Müşteri Temsilcisi
                            </option>

                            <option value="OPERATION">
                                Operasyon Yetkilisi
                            </option>
                        </select>

                        <select
                            value={sortType}
                            onChange={(event) =>
                                setSortType(
                                    event.target.value
                                )
                            }
                        >
                            <option value="ROLE">
                                Role göre sırala
                            </option>

                            <option value="NAME">
                                İsme göre sırala
                            </option>
                        </select>

                        <label className="admin-active-filter">
                            <input
                                type="checkbox"
                                checked={onlyActive}
                                onChange={(event) =>
                                    setOnlyActive(
                                        event.target.checked
                                    )
                                }
                            />

                            <span>Sadece aktifler</span>
                        </label>
                    </div>
                </div>

                {loading && (
                    <div className="admin-message">
                        Kullanıcılar yükleniyor...
                    </div>
                )}

                {error && (
                    <div
                        className={
                            'admin-message admin-error'
                        }
                    >
                        {error}
                    </div>
                )}

                {!loading &&
                    !error &&
                    manageableUsers.length === 0 && (
                        <div className="admin-message">
                            Aramaya uygun kullanıcı
                            bulunamadı.
                        </div>
                    )}

                {!loading &&
                    !error &&
                    manageableUsers.length > 0 && (
                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                <tr>
                                    <th>Ad Soyad</th>
                                    <th>Kullanıcı Adı</th>
                                    <th>E-posta</th>
                                    <th>Rol</th>
                                    <th>Durum</th>
                                    <th>İşlem</th>
                                </tr>
                                </thead>

                                <tbody>
                                {manageableUsers.map(
                                    (user) => {
                                        const userRole =
                                            normalizeRole(
                                                user
                                            );

                                        const rowBusy =
                                            updatingId ===
                                            user.id ||
                                            roleUpdatingId ===
                                            user.id ||
                                            deletingId ===
                                            user.id;

                                        return (
                                            <tr key={user.id}>
                                                <td>
                                                    <div className="admin-person">
                                                            <span className="admin-avatar">
                                                                {user.firstName
                                                                    ?.charAt(
                                                                        0
                                                                    )}

                                                                {user.lastName
                                                                    ?.charAt(
                                                                        0
                                                                    )}
                                                            </span>

                                                        <strong>
                                                            {
                                                                user.firstName
                                                            }{' '}
                                                            {
                                                                user.lastName
                                                            }
                                                        </strong>
                                                    </div>
                                                </td>

                                                <td>
                                                    {user.username}
                                                </td>

                                                <td>
                                                    {user.email}
                                                </td>

                                                <td>
                                                    <select
                                                        className={
                                                            `admin-role-select ` +
                                                            `admin-role-${userRole.toLowerCase()}`
                                                        }
                                                        value={
                                                            userRole
                                                        }
                                                        onChange={(
                                                            event
                                                        ) =>
                                                            changeRole(
                                                                user,
                                                                event
                                                                    .target
                                                                    .value
                                                            )
                                                        }
                                                        disabled={
                                                            rowBusy
                                                        }
                                                    >
                                                        <option value="AGENT">
                                                            Müşteri
                                                            Temsilcisi
                                                        </option>

                                                        <option value="OPERATION">
                                                            Operasyon
                                                            Yetkilisi
                                                        </option>
                                                    </select>
                                                </td>

                                                <td>
                                                        <span
                                                            className={
                                                                user.isActive
                                                                    ? 'admin-status active'
                                                                    : 'admin-status passive'
                                                            }
                                                        >
                                                            {user.isActive
                                                                ? 'Aktif'
                                                                : 'Pasif'}
                                                        </span>
                                                </td>

                                                <td>
                                                    <div className="admin-row-actions">
                                                        <button
                                                            type="button"
                                                            className={
                                                                user.isActive
                                                                    ? 'admin-disable-button'
                                                                    : 'admin-enable-button'
                                                            }
                                                            onClick={() =>
                                                                toggleActive(
                                                                    user
                                                                )
                                                            }
                                                            disabled={
                                                                rowBusy
                                                            }
                                                        >
                                                            {updatingId ===
                                                            user.id
                                                                ? 'Güncelleniyor...'
                                                                : user.isActive
                                                                    ? 'Pasif Yap'
                                                                    : 'Aktif Yap'}
                                                        </button>

                                                        {!user.isActive && (
                                                            <button
                                                                type="button"
                                                                className="admin-delete-button"
                                                                onClick={() =>
                                                                    deleteUser(
                                                                        user
                                                                    )
                                                                }
                                                                disabled={
                                                                    rowBusy
                                                                }
                                                            >
                                                                {deletingId ===
                                                                user.id
                                                                    ? 'Siliniyor...'
                                                                    : 'Kalıcı Sil'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    }
                                )}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            {showForm && (
                <div
                    className="admin-modal-backdrop"
                    onMouseDown={closeForm}
                >
                    <div
                        className="admin-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="admin-modal-heading">
                            <div>
                                <h2>Yeni Kullanıcı Ekle</h2>

                                <p>
                                    Agent veya operasyon
                                    personeli oluşturun.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="admin-close-button"
                                onClick={closeForm}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={createUser}>
                            <div className="admin-form-grid">
                                <label>
                                    <span>Ad</span>

                                    <input
                                        name="firstName"
                                        value={
                                            form.firstName
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                    />
                                </label>

                                <label>
                                    <span>Soyad</span>

                                    <input
                                        name="lastName"
                                        value={
                                            form.lastName
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                    />
                                </label>

                                <label>
                                    <span>Kullanıcı adı</span>

                                    <input
                                        name="username"
                                        value={
                                            form.username
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        autoComplete="off"
                                    />
                                </label>

                                <label>
                                    <span>E-posta</span>

                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={
                                            handleFormChange
                                        }
                                    />
                                </label>

                                <label>
                                    <span>Geçici şifre</span>

                                    <input
                                        type="password"
                                        name="password"
                                        value={
                                            form.password
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        autoComplete={
                                            'new-password'
                                        }
                                    />
                                </label>

                                <label>
                                    <span>Rol</span>

                                    <select
                                        name="roleName"
                                        value={
                                            form.roleName
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                    >
                                        <option value="AGENT">
                                            Müşteri Temsilcisi
                                        </option>

                                        <option value="OPERATION">
                                            Operasyon Yetkilisi
                                        </option>
                                    </select>
                                </label>
                            </div>

                            {formError && (
                                <div className="admin-form-error">
                                    {formError}
                                </div>
                            )}

                            <div className="admin-form-actions">
                                <button
                                    type="button"
                                    className={
                                        'admin-secondary-button'
                                    }
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Vazgeç
                                </button>

                                <button
                                    type="submit"
                                    className={
                                        'admin-primary-button'
                                    }
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Kaydediliyor...'
                                        : 'Kullanıcıyı Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}