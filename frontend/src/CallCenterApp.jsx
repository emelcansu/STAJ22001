import { useEffect, useState } from 'react';
import { requestService } from './services/requestService';
import { customerService } from './services/customerService';
import './App.css';
import './styles/requests.css';
import AdminPage from './pages/AdminPage';
import OperationHistoryPage from './pages/OperationHistoryPage';
import OperationProcessesPage from './pages/OperationProcessesPage';

const agentAction = (name) => ({
    name,
    workflowType: 'AGENT_ACTION'
});

const operationReview = (name) => ({
    name,
    workflowType: 'OPERATION_REVIEW'
});

const requestTypes = [
    {
        id: 2,
        name: 'Kredi Ön Başvurusu',
        subjects: [
            operationReview('İhtiyaç Kredisi'),
            operationReview('Taşıt Kredisi'),
            operationReview('Konut Kredisi')
        ]
    },
    {
        id: 4,
        name: 'Şifre Blokesi İşlemi',
        subjects: [
            agentAction('Mobil Bankacılık Şifre Blokesi Kaldırma')
        ]
    }
];

function CallCenterApp({ currentUser, onLogout }) {
    const rawRole = currentUser?.role?.roleName || currentUser?.role || '';
    // Türkçe İ / I harfi uyumsuzluğunu önlemek için ve esnek arama
    const role = String(rawRole)
        .trim()
        .toLocaleUpperCase('tr-TR')
        .replaceAll('İ', 'I');

    const isAgent = role === 'AGENT';
    const isOperation = role === 'OPERATION';
    const isAdmin = role === 'ADMIN';


    // Başlangıç sayfasını role.includes durumlarına göre doğru atıyoruz:
    const [page, setPage] = useState(
        isAgent
            ? 'dashboard'
            : isOperation
                ? 'operation'
                : 'admin'
    );

    useEffect(() => {
        if (isAgent) {
            setPage('dashboard');
            return;
        }

        if (isOperation) {
            setPage('operation');
            return;
        }

        if (isAdmin) {
            setPage('admin');
        }
    }, [role]);

    const [requests, setRequests] = useState([]);
    const [myRequests, setMyRequests] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadRequests = async () => {
        try {
            setLoading(true);
            setError('');

            if (isAgent) {
                const [allData, myData] = await Promise.all([
                    requestService.getAllRequests(),
                    requestService.getMyRequests()
                ]);

                setRequests(allData);
                setMyRequests(myData);
            } else if (isOperation) {
                const allData = await requestService.getAllRequests();
                setRequests(allData);
                setMyRequests([]);
            } else {
                setRequests([]);
                setMyRequests([]);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Talepler alınamadı.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, [role]);

    const openNewRequest = () => {
        setSelectedCustomer(null);
        setPage('create');
    };

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <span className="brand-icon">B</span>

                    <div>
                        <strong>Banka</strong>
                        <small>Çağrı Merkezi</small>
                    </div>
                </div>

                <nav className="menu">
                    {isAgent && (
                        <>
                            <button
                                className={`menu-item ${
                                    page === 'dashboard' ? 'active' : ''
                                }`}
                                onClick={() => setPage('dashboard')}
                            >
                                ⌂ Ana Sayfa
                            </button>

                            <button
                                className={`menu-item ${
                                    page === 'create' ? 'active' : ''
                                }`}
                                onClick={openNewRequest}
                            >
                                ＋ Yeni İşlem
                            </button>

                            <button
                                className={`menu-item ${
                                    page === 'allRequests' ? 'active' : ''
                                }`}
                                onClick={() => setPage('allRequests')}
                            >
                                ☷ Tüm Talepler
                            </button>

                            <button
                                className={`menu-item ${
                                    page === 'myRequests' ? 'active' : ''
                                }`}
                                onClick={() => setPage('myRequests')}
                            >
                                ☷ Taleplerim
                            </button>
                        </>
                    )}


                    {isOperation && (
                        <>
                            <button
                                className={`menu-item ${
                                    page === 'operation' ? 'active' : ''
                                }`}
                                onClick={() => setPage('operation')}
                            >
                                ⚙ İşlem Kuyruğu
                            </button>

                            <button
                                className={`menu-item ${
                                    page === 'operationHistory' ? 'active' : ''
                                }`}
                                onClick={() => setPage('operationHistory')}
                            >
                                ◷ İşlem Geçmişi
                            </button>

                            <button
                                className={`menu-item ${
                                    page === 'processManagement' ? 'active' : ''
                                }`}
                                onClick={() => setPage('processManagement')}
                            >
                                ☷ İşlem Yönetimi
                            </button>
                        </>
                    )}

                    {isAdmin && (
                        <button
                            className={`menu-item ${
                                page === 'admin' ? 'active' : ''
                            }`}
                            onClick={() => setPage('admin')}
                        >
                            ♙ Kullanıcı Yönetimi
                        </button>
                    )}
                </nav>

                <div className="sidebar-user">
                    <div className="sidebar-user-info">
                        <div className="sidebar-user-avatar">
                            {currentUser.firstName?.charAt(0)}
                            {currentUser.lastName?.charAt(0)}
                        </div>

                        <div>
                            <strong>
                                {currentUser.firstName}{' '}
                                {currentUser.lastName}
                            </strong>

                            <span>{getRoleLabel(role)}</span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={onLogout}
                    >
                        Çıkış Yap
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {page === 'dashboard' && isAgent && (
                    <Dashboard
                        requests={requests}
                        loading={loading}
                        error={error}
                        openNewRequest={openNewRequest}
                    />
                )}

                {page === 'create' && isAgent && (
                    <NewRequestPage
                        customer={selectedCustomer}
                        onCustomerSelected={setSelectedCustomer}
                        onCancel={() => {
                            setSelectedCustomer(null);
                            setPage('dashboard');
                        }}
                        onCreated={async () => {
                            await loadRequests();
                            setSelectedCustomer(null);
                            setPage('dashboard');
                        }}
                    />
                )}

                {page === 'allRequests' && isAgent && (
                    <RequestsTable
                        requests={requests}
                        loading={loading}
                        error={error}
                        title="Tüm Talepler"
                        enableSearch
                    />
                )}

                {page === 'myRequests' && isAgent && (
                    <RequestsTable
                        requests={myRequests}
                        loading={loading}
                        error={error}
                        title="Taleplerim"
                        allowCancellation
                        onUpdated={loadRequests}
                    />
                )}

                {page === 'operation' && isOperation && (
                    <OperationPanel
                        requests={requests}
                        loading={loading}
                        error={error}
                        onUpdated={loadRequests}
                    />
                )}

                {page === 'operationHistory' && isOperation && (
                    <OperationHistoryPage
                        requests={requests}
                        loading={loading}
                        error={error}
                    />
                )}

                {page === 'processManagement' && isOperation && (
                    <OperationProcessesPage />
                )}

                {page === 'admin' && isAdmin && (
                    <AdminPage />
                )}
            </main>
        </div>
    );
}

function Dashboard({
                       requests,
                       loading,
                       error,
                       openNewRequest
                   }) {
    const countStatus = (...statuses) =>
        requests.filter((request) =>
            statuses.includes(
                request.status?.toLocaleLowerCase('tr-TR')
            )
        ).length;

    return (
        <>
            <header className="topbar">
                <div>
                    <h1>Ana Sayfa</h1>
                    <p>
                        Banka Talep ve Çağrı Merkezi Yönetim Sistemi
                    </p>
                </div>

                <button
                    className="new-request-button"
                    onClick={openNewRequest}
                >
                    ＋ Yeni İşlem Başlat
                </button>
            </header>

            <section className="stats">
                <StatCard
                    title="Toplam Talepler"
                    value={requests.length}
                />

                <StatCard
                    title="Bekleyen"
                    value={countStatus(
                        'beklemede',
                        'pending'
                    )}
                    className="waiting"
                />

                <StatCard
                    title="İncelenen"
                    value={countStatus(
                        'inceleniyor',
                        'in review'
                    )}
                    className="reviewing"
                />

                <StatCard
                    title="Tamamlanan"
                    value={countStatus(
                        'tamamlandı',
                        'completed'
                    )}
                    className="completed"
                />
            </section>

            <RequestsTable
                requests={requests.slice(0, 8)}
                loading={loading}
                error={error}
                title="Son Talepler"
            />
        </>
    );
}

function NewRequestPage({
                            customer,
                            onCustomerSelected,
                            onCancel,
                            onCreated
                        }) {
    return (
        <>
            <header className="topbar">
                <div>
                    <h1>Yeni Müşteri İşlemi</h1>

                    <p>
                        Müşteriyi sorgulayın ve uygulanacak süreci seçin
                    </p>
                </div>
            </header>

            {!customer ? (
                <CustomerSearch
                    onCustomerSelected={onCustomerSelected}
                />
            ) : (
                <CreateRequest
                    customer={customer}
                    onCancel={onCancel}
                    onCreated={onCreated}
                    onChangeCustomer={() =>
                        onCustomerSelected(null)
                    }
                />
            )}
        </>
    );
}

function CustomerSearch({ onCustomerSelected }) {
    const [searchType, setSearchType] =
        useState('tckn');
    const [searchValue, setSearchValue] =
        useState('');
    const [customer, setCustomer] =
        useState(null);
    const [searching, setSearching] =
        useState(false);
    const [message, setMessage] =
        useState('');

    const handleSearch = async (event) => {
        event.preventDefault();

        setCustomer(null);
        setMessage('');

        if (!searchValue.trim()) {
            setMessage(
                'Lütfen sorgulanacak bilgiyi girin.'
            );
            return;
        }

        try {
            setSearching(true);

            const data =
                await customerService.searchCustomer(
                    searchType,
                    searchValue.trim()
                );

            setCustomer(data);
        } catch (err) {
            if (err.response?.status === 404) {
                setMessage(
                    'Bu bilgilerle kayıtlı müşteri bulunamadı.'
                );
            } else {
                setMessage(
                    'Müşteri sorgulanırken bir hata oluştu.'
                );
            }
        } finally {
            setSearching(false);
        }
    };

    return (
        <section className="call-panel">
            <div className="call-panel-title">
                <h2>Müşteri Sorgulama</h2>

                <p>
                    TCKN veya telefon numarasıyla müşteriyi bulun.
                </p>
            </div>

            <form
                className="search-form"
                onSubmit={handleSearch}
            >
                <div className="search-type">
                    <label>
                        <input
                            type="radio"
                            name="searchType"
                            value="tckn"
                            checked={searchType === 'tckn'}
                            onChange={(event) => {
                                setSearchType(event.target.value);
                                setSearchValue('');
                            }}
                        />
                        TCKN
                    </label>

                    <label>
                        <input
                            type="radio"
                            name="searchType"
                            value="phone"
                            checked={searchType === 'phone'}
                            onChange={(event) => {
                                setSearchType(event.target.value);
                                setSearchValue('');
                            }}
                        />
                        Telefon No
                    </label>
                </div>

                <div className="search-row">
                    <input
                        value={searchValue}
                        onChange={(event) =>
                            setSearchValue(event.target.value)
                        }
                        placeholder={
                            searchType === 'tckn'
                                ? '11 haneli TCKN giriniz'
                                : 'Telefon numarası giriniz'
                        }
                        maxLength={
                            searchType === 'tckn' ? 11 : 15
                        }
                    />

                    <button
                        type="submit"
                        disabled={searching}
                    >
                        {searching
                            ? 'Sorgulanıyor...'
                            : 'Müşteriyi Sorgula'}
                    </button>
                </div>
            </form>

            {message && (
                <div className="search-message">
                    {message}
                </div>
            )}

            {customer && (
                <div className="customer-card">
                    <div className="customer-avatar">
                        {customer.firstName?.charAt(0)}
                        {customer.lastName?.charAt(0)}
                    </div>

                    <div className="customer-details">
                        <h3>
                            {customer.firstName}{' '}
                            {customer.lastName}
                        </h3>

                        <div className="customer-grid">
                            <p>
                                <span>Müşteri No</span>
                                {customer.customerNo}
                            </p>

                            <p>
                                <span>TCKN</span>
                                {maskTckn(customer.tckn)}
                            </p>

                            <p>
                                <span>Telefon</span>
                                {customer.phoneNumber}
                            </p>

                            <p>
                                <span>E-posta</span>
                                {customer.email || '-'}
                            </p>

                            <p>
                                <span>Dijital Bankacılık</span>
                                {customer.digitalBankingStatus === 'BLOCKED'
                                    ? 'Blokeli'
                                    : 'Aktif'}
                            </p>
                        </div>
                    </div>

                    <button
                        className="customer-request-button"
                        onClick={() =>
                            onCustomerSelected(customer)
                        }
                    >
                        Bu Müşteri İçin İşlem Başlat
                    </button>
                </div>
            )}
        </section>
    );
}

function CreateRequest({
                           customer,
                           onCreated,
                           onCancel,
                           onChangeCustomer
                       }) {
    const [typeId, setTypeId] = useState('');
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [identityVerified, setIdentityVerified] = useState(false);
    const [smsSent, setSmsSent] = useState(false);
    const [simulationCode, setSimulationCode] = useState('');
    const [smsInput, setSmsInput] = useState('');
    const [smsVerified, setSmsVerified] = useState(false);
    const [blockReasonInformed, setBlockReasonInformed] = useState(false);
    const [requestedAmount, setRequestedAmount] = useState('');
    const [termMonths, setTermMonths] = useState('');
    const [monthlyIncome, setMonthlyIncome] = useState('');
    const [employmentStatus, setEmploymentStatus] = useState('');
    const [customerConsent, setCustomerConsent] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const selectedType = requestTypes.find(
        (type) => type.id === Number(typeId)
    );

    const selectedSubject = selectedType?.subjects.find(
        (item) => item.name === subject
    );

    const isInstantAction =
        selectedSubject?.workflowType === 'AGENT_ACTION';
    const isCreditApplication =
        selectedSubject?.workflowType === 'OPERATION_REVIEW';
    const hasDigitalBlock =
        customer.digitalBankingStatus === 'BLOCKED';

    const resetProcessFields = () => {
        setIdentityVerified(false);
        setSmsSent(false);
        setSimulationCode('');
        setSmsInput('');
        setSmsVerified(false);
        setBlockReasonInformed(false);
        setRequestedAmount('');
        setTermMonths('');
        setMonthlyIncome('');
        setEmploymentStatus('');
        setCustomerConsent(false);
        setDescription('');
        setMessage('');
    };

    const sendSimulationSms = () => {
        if (!identityVerified) {
            setMessage('Önce müşteri kimlik doğrulamasını tamamlayın.');
            return;
        }

        const code = String(Math.floor(100000 + Math.random() * 900000));
        setSimulationCode(code);
        setSmsSent(true);
        setSmsVerified(false);
        setSmsInput('');
        setMessage('');
    };

    const verifySimulationSms = () => {
        if (smsInput.trim() !== simulationCode) {
            setSmsVerified(false);
            setMessage('Doğrulama kodu hatalı.');
            return;
        }

        setSmsVerified(true);
        setMessage('SMS doğrulaması başarılı.');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');

        if (!typeId || !subject || !selectedSubject) {
            setMessage('Lütfen işlem grubunu ve işlem türünü seçin.');
            return;
        }

        if (
            isInstantAction &&
            (!hasDigitalBlock ||
                !identityVerified ||
                !smsVerified ||
                !blockReasonInformed)
        ) {
            setMessage(
                !hasDigitalBlock
                    ? 'Bu müşterinin aktif bir dijital bankacılık blokesi bulunmuyor.'
                    : 'Bloke kaldırmadan önce tüm güvenlik adımlarını tamamlayın.'
            );
            return;
        }

        if (
            isCreditApplication &&
            (Number(requestedAmount) <= 0 ||
                Number(termMonths) <= 0 ||
                Number(monthlyIncome) <= 0 ||
                !employmentStatus ||
                !customerConsent)
        ) {
            setMessage('Kredi ön başvurusu için zorunlu alanları ve müşteri onayını tamamlayın.');
            return;
        }

        const processDescription = isInstantAction
            ? [
                `İşlem: ${subject}`,
                'Kimlik doğrulama: Başarılı',
                'SMS doğrulama: Başarılı',
                'Bloke nedeni müşteriye bildirildi.',
                description.trim() && `Temsilci notu: ${description.trim()}`
            ].filter(Boolean).join('\n')
            : [
                `Kredi türü: ${subject}`,
                `Talep edilen tutar: ${Number(requestedAmount).toLocaleString('tr-TR')} TL`,
                `Vade: ${termMonths} ay`,
                `Aylık net gelir: ${Number(monthlyIncome).toLocaleString('tr-TR')} TL`,
                `Çalışma durumu: ${employmentStatus}`,
                'Müşteri bilgilendirmesi ve başvuru onayı alındı.',
                description.trim() && `Temsilci notu: ${description.trim()}`
            ].filter(Boolean).join('\n');

        try {
            setSaving(true);

            await requestService.createRequest({
                customer: {
                    customerId: customer.customerId
                },
                requestTypeId: Number(typeId),
                requestType: subject,
                workflowType: selectedSubject.workflowType,
                description: processDescription,
                verificationCompleted: isInstantAction,
                creditType: isCreditApplication ? subject : null,
                requestedAmount: isCreditApplication ? Number(requestedAmount) : null,
                termMonths: isCreditApplication ? Number(termMonths) : null,
                monthlyIncome: isCreditApplication ? Number(monthlyIncome) : null,
                employmentStatus: isCreditApplication ? employmentStatus : null,
                customerConsent: isCreditApplication ? customerConsent : false
            });

            await onCreated();
        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                err.message ||
                'Talep kaydedilemedi.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <div className="selected-customer">
                <div>
                    <strong>
                        {customer.firstName}{' '}
                        {customer.lastName}
                    </strong>

                    <span>
                        Müşteri No: {customer.customerNo}
                    </span>

                    <span>
                        Telefon: {customer.phoneNumber}
                    </span>

                    <span>
                        Dijital bankacılık: {hasDigitalBlock ? 'Blokeli' : 'Aktif'}
                    </span>
                </div>

                <button
                    type="button"
                    className="change-customer-button"
                    onClick={onChangeCustomer}
                >
                    Müşteriyi Değiştir
                </button>
            </div>

            <section className="form-panel">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>İşlem grubu</label>

                        <select
                            value={typeId}
                            onChange={(event) => {
                                setTypeId(event.target.value);
                                setSubject('');
                                resetProcessFields();
                            }}
                        >
                            <option value="">
                                İşlem grubu seçiniz
                            </option>

                            {requestTypes.map((type) => (
                                <option
                                    key={type.id}
                                    value={type.id}
                                >
                                    {type.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>İşlem türü</label>

                        <select
                            value={subject}
                            onChange={(event) => {
                                setSubject(event.target.value);
                                resetProcessFields();
                            }}
                            disabled={!selectedType}
                        >
                            <option value="">
                                İşlem türü seçiniz
                            </option>

                            {selectedType?.subjects.map(
                                (item) => (
                                    <option
                                        key={item.name}
                                        value={item.name}
                                    >
                                        {item.name}
                                    </option>
                                )
                            )}
                        </select>
                    </div>

                    {selectedSubject && (
                        <div
                            className={`workflow-information ${
                                selectedSubject.workflowType === 'AGENT_ACTION'
                                    ? 'workflow-agent'
                                    : 'workflow-operation'
                            }`}
                        >
                            <strong>
                                {selectedSubject.workflowType === 'AGENT_ACTION'
                                    ? 'Temsilci İşlemi'
                                    : 'Operasyon İncelemesi'}
                            </strong>

                            <span>
                                {selectedSubject.workflowType === 'AGENT_ACTION'
                                    ? 'Bu işlem müşteri doğrulandıktan sonra görüşme sırasında tamamlanır.'
                                    : 'Bu talep Beklemede durumuyla operasyon ekibine gönderilir.'}
                            </span>
                        </div>
                    )}

                    {isInstantAction && (
                        <div className="process-card">
                            <h3>Güvenlik ve İşlem Adımları</h3>

                            <label className="process-check-row">
                                <input
                                    type="checkbox"
                                    checked={identityVerified}
                                    onChange={(event) => {
                                        setIdentityVerified(event.target.checked);
                                        setSmsSent(false);
                                        setSmsVerified(false);
                                        setSimulationCode('');
                                        setSmsInput('');
                                    }}
                                />
                                <span>Müşterinin kimliği güvenlik sorularıyla doğrulandı.</span>
                            </label>

                            <div className="sms-verification-box">
                                <button
                                    type="button"
                                    className="secondary-action-button"
                                    onClick={sendSimulationSms}
                                    disabled={!identityVerified}
                                >
                                    SMS Doğrulama Kodu Gönder
                                </button>

                                {smsSent && (
                                    <>
                                        <div className="simulation-code">
                                            Demo SMS kodu: <strong>{simulationCode}</strong>
                                        </div>

                                        <div className="sms-code-entry">
                                            <input
                                                inputMode="numeric"
                                                maxLength="6"
                                                value={smsInput}
                                                onChange={(event) =>
                                                    setSmsInput(event.target.value.replace(/\D/g, ''))
                                                }
                                                placeholder="6 haneli kod"
                                            />
                                            <button
                                                type="button"
                                                className="secondary-action-button"
                                                onClick={verifySimulationSms}
                                            >
                                                Kodu Doğrula
                                            </button>
                                        </div>
                                    </>
                                )}

                                {smsVerified && (
                                    <div className="verification-success">✓ SMS doğrulandı</div>
                                )}
                            </div>

                            <div className="block-reason-box">
                                <span>Bloke nedeni</span>
                                <strong>
                                    {hasDigitalBlock
                                        ? customer.digitalBlockReason ||
                                        'Dijital bankacılık erişimi blokeli.'
                                        : 'Müşterinin aktif bir blokesi bulunmuyor.'}
                                </strong>
                            </div>

                            <label className="process-check-row">
                                <input
                                    type="checkbox"
                                    checked={blockReasonInformed}
                                    onChange={(event) => setBlockReasonInformed(event.target.checked)}
                                />
                                <span>Müşteriye bloke nedeni bildirildi.</span>
                            </label>
                        </div>
                    )}

                    {isCreditApplication && (
                        <div className="process-card">
                            <h3>Kredi Ön Başvuru Bilgileri</h3>

                            <div className="process-form-grid">
                                <div className="form-group">
                                    <label>Talep edilen tutar (TL)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1000"
                                        value={requestedAmount}
                                        onChange={(event) => setRequestedAmount(event.target.value)}
                                        placeholder="Örn. 50000"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Vade (ay)</label>
                                    <select value={termMonths} onChange={(event) => setTermMonths(event.target.value)}>
                                        <option value="">Vade seçiniz</option>
                                        {[3, 6, 12, 18, 24, 36, 48].map((month) => (
                                            <option key={month} value={month}>{month} ay</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Aylık net gelir (TL)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1000"
                                        value={monthlyIncome}
                                        onChange={(event) => setMonthlyIncome(event.target.value)}
                                        placeholder="Örn. 35000"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Çalışma durumu</label>
                                    <select value={employmentStatus} onChange={(event) => setEmploymentStatus(event.target.value)}>
                                        <option value="">Seçiniz</option>
                                        <option value="Ücretli Çalışan">Ücretli Çalışan</option>
                                        <option value="Serbest Meslek">Serbest Meslek</option>
                                        <option value="Emekli">Emekli</option>
                                        <option value="Diğer">Diğer</option>
                                    </select>
                                </div>
                            </div>

                            <label className="process-check-row consent-row">
                                <input
                                    type="checkbox"
                                    checked={customerConsent}
                                    onChange={(event) => setCustomerConsent(event.target.checked)}
                                />
                                <span>
                                    Müşteri kredi ön başvurusu hakkında bilgilendirildi ve değerlendirmeye gönderilmesini onayladı.
                                </span>
                            </label>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Temsilci notu (isteğe bağlı)</label>

                        <textarea
                            rows="6"
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            placeholder="İşlemle ilgili ek açıklama yazabilirsiniz..."
                        />
                    </div>

                    {message && (
                        <div className="form-message">
                            {message}
                        </div>
                    )}

                    <div className="form-actions">
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={onCancel}
                        >
                            Vazgeç
                        </button>

                        <button
                            type="submit"
                            className="save-button"
                            disabled={saving}
                        >
                            {saving
                                ? 'Kaydediliyor...'
                                : selectedSubject?.workflowType === 'AGENT_ACTION'
                                    ? 'Blokeyi Kaldır ve İşlemi Tamamla'
                                    : 'Kredi Ön Başvurusunu Operasyona Gönder'}
                        </button>
                    </div>
                </form>
            </section>
        </>
    );
}

function RequestsTable({
                           requests,
                           loading,
                           error,
                           title = 'Tüm Talepler',
                           enableSearch = false,
                           allowCancellation = false,
                           onUpdated
                       }) {
    const [searchText, setSearchText] = useState('');
    const [detailRequest, setDetailRequest] = useState(null);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelError, setCancelError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const normalizedSearch = searchText
        .trim()
        .toLocaleLowerCase('tr-TR');

    const filteredRequests = requests.filter((request) => {
        if (!normalizedSearch) return true;

        const customerName = request.customer
            ? `${request.customer.firstName || ''} ${request.customer.lastName || ''}`
            : '';

        const creatorName = request.createdBy
            ? `${request.createdBy.firstName || ''} ${request.createdBy.lastName || ''}`
            : '';

        const searchableText = [
            request.requestNo,
            customerName,
            request.customer?.customerNo,
            creatorName,
            request.createdBy?.username,
            request.requestType,
            request.status,
            request.description
        ]
            .filter(Boolean)
            .join(' ')
            .toLocaleLowerCase('tr-TR');

        return searchableText.includes(normalizedSearch);
    });

    const canCancel = (status = '') => {
        const value = status.toLocaleLowerCase('tr-TR');

        return [
            'beklemede',
            'pending',
            'inceleniyor',
            'in review',
            'eksik bilgi',
            'missing info'
        ].includes(value);
    };

    const closeCancelModal = () => {
        setSelectedRequest(null);
        setCancelReason('');
        setCancelError('');
    };

    const submitCancellation = async () => {
        if (!cancelReason.trim()) {
            setCancelError('İptal nedeni yazmak zorunludur.');
            return;
        }

        try {
            setSubmitting(true);
            setCancelError('');

            await requestService.requestCancellation(
                selectedRequest.id,
                cancelReason.trim()
            );

            closeCancelModal();

            if (onUpdated) {
                await onUpdated();
            }
        } catch (err) {
            setCancelError(
                err.response?.data?.message ||
                'İptal talebi oluşturulamadı.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <section className="request-panel">
                <div className="panel-header requests-panel-header">
                    <div>
                        <h2>{title}</h2>

                        <p>
                            {enableSearch && normalizedSearch
                                ? `${filteredRequests.length} talep bulundu`
                                : `Toplam ${requests.length} talep`}
                        </p>
                    </div>

                    {enableSearch && (
                        <div className="request-search-box">
                            <span>⌕</span>
                            <input
                                type="search"
                                value={searchText}
                                onChange={(event) =>
                                    setSearchText(event.target.value)
                                }
                                placeholder="Talep no, müşteri, temsilci veya durum ara"
                            />
                            {searchText && (
                                <button
                                    type="button"
                                    onClick={() => setSearchText('')}
                                    aria-label="Aramayı temizle"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {loading && (
                    <div className="message">
                        Talepler yükleniyor...
                    </div>
                )}

                {error && (
                    <div className="message error">
                        {error}
                    </div>
                )}

                {!loading &&
                    !error &&
                    filteredRequests.length === 0 && (
                        <div className="message">
                            {normalizedSearch
                                ? 'Aramaya uygun talep bulunamadı.'
                                : 'Kayıtlı talep bulunamadı.'}
                        </div>
                    )}

                {!loading &&
                    !error &&
                    filteredRequests.length > 0 && (
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                <tr>
                                    <th>Talep No</th>
                                    <th>Müşteri</th>
                                    <th>Oluşturan Temsilci</th>
                                    <th>Talep Türü</th>
                                    <th>Açıklama</th>
                                    <th>Durum</th>

                                    <th>İşlem</th>
                                </tr>
                                </thead>

                                <tbody>
                                {filteredRequests.map((request) => (
                                    <tr key={request.id}>
                                        <td>
                                            {request.requestNo ||
                                                `#${request.id}`}
                                        </td>

                                        <td>
                                            {request.customer
                                                ? `${request.customer.firstName} ${request.customer.lastName}`
                                                : '-'}
                                        </td>

                                        <td>
                                            {request.createdBy
                                                ? `${request.createdBy.firstName || ''} ${request.createdBy.lastName || ''}`.trim() || request.createdBy.username
                                                : '-'}
                                        </td>

                                        <td>
                                            {request.requestType || '-'}
                                        </td>

                                        <td>
                                            {request.description || '-'}
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${getStatusClass(
                                                    request.status
                                                )}`}
                                            >
                                                {request.status ||
                                                    'Belirsiz'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="request-row-actions">
                                                <button
                                                    type="button"
                                                    className="request-detail-button"
                                                    onClick={() =>
                                                        setDetailRequest(request)
                                                    }
                                                >
                                                    Detay
                                                </button>

                                                {allowCancellation && canCancel(
                                                    request.status
                                                ) && (
                                                    <button
                                                        className="cancel-request-button"
                                                        onClick={() =>
                                                            setSelectedRequest(
                                                                request
                                                            )
                                                        }
                                                    >
                                                        İptal Talebi
                                                    </button>
                                                )}

                                                {allowCancellation && !canCancel(
                                                    request.status
                                                ) && (
                                                    <span className="no-action">
                                                        -
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            {detailRequest && (
                <div
                    className="modal-backdrop"
                    onMouseDown={() => setDetailRequest(null)}
                >
                    <div
                        className="request-detail-modal"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="request-detail-heading">
                            <div>
                                <span>İşlem Detayı</span>
                                <h3>
                                    {detailRequest.requestNo || `#${detailRequest.id}`}
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setDetailRequest(null)}
                                aria-label="Detayı kapat"
                            >
                                ×
                            </button>
                        </div>

                        <div className="request-detail-grid">
                            <div>
                                <span>Müşteri</span>
                                <strong>
                                    {detailRequest.customer
                                        ? `${detailRequest.customer.firstName} ${detailRequest.customer.lastName}`
                                        : '-'}
                                </strong>
                            </div>

                            <div>
                                <span>Müşteri No</span>
                                <strong>
                                    {detailRequest.customer?.customerNo || '-'}
                                </strong>
                            </div>

                            <div>
                                <span>Oluşturan Temsilci</span>
                                <strong>
                                    {detailRequest.createdBy
                                        ? `${detailRequest.createdBy.firstName || ''} ${detailRequest.createdBy.lastName || ''}`.trim() || detailRequest.createdBy.username
                                        : '-'}
                                </strong>
                            </div>

                            <div>
                                <span>İşlem Türü</span>
                                <strong>{detailRequest.requestType || '-'}</strong>
                            </div>

                            <div>
                                <span>Durum</span>
                                <strong>
                                    <span className={`status-badge ${getStatusClass(detailRequest.status)}`}>
                                        {detailRequest.status || 'Belirsiz'}
                                    </span>
                                </strong>
                            </div>

                            <div>
                                <span>Oluşturulma Tarihi</span>
                                <strong>
                                    {formatRequestDate(
                                        detailRequest.createdAt ||
                                        detailRequest.createdDate
                                    )}
                                </strong>
                            </div>
                        </div>

                        {detailRequest.creditType && (
                            <div className="request-detail-grid credit-detail-grid">
                                <div>
                                    <span>Kredi Türü</span>
                                    <strong>{detailRequest.creditType}</strong>
                                </div>
                                <div>
                                    <span>Talep Edilen Tutar</span>
                                    <strong>{formatMoney(detailRequest.requestedAmount)}</strong>
                                </div>
                                <div>
                                    <span>Vade</span>
                                    <strong>{detailRequest.termMonths} ay</strong>
                                </div>
                                <div>
                                    <span>Aylık Net Gelir</span>
                                    <strong>{formatMoney(detailRequest.monthlyIncome)}</strong>
                                </div>
                                <div>
                                    <span>Çalışma Durumu</span>
                                    <strong>{detailRequest.employmentStatus || '-'}</strong>
                                </div>
                                <div>
                                    <span>Müşteri Onayı</span>
                                    <strong>{detailRequest.customerConsent ? 'Alındı' : 'Alınmadı'}</strong>
                                </div>
                            </div>
                        )}

                        <div className="request-detail-description">
                            <span>Açıklama</span>
                            <p>{detailRequest.description || '-'}</p>
                        </div>

                        <div className="request-detail-footer">
                            <button
                                type="button"
                                onClick={() => setDetailRequest(null)}
                            >
                                Kapat
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {selectedRequest && (
                <div className="modal-backdrop">
                    <div className="cancel-modal">
                        <h3>İptal Talebi Oluştur</h3>

                        <p>
                            <strong>
                                {selectedRequest.requestNo}
                            </strong>{' '}
                            numaralı talebin iptal edilme
                            nedenini yazın.
                        </p>

                        <textarea
                            rows="5"
                            value={cancelReason}
                            onChange={(event) =>
                                setCancelReason(event.target.value)
                            }
                            placeholder="İptal nedenini açıklayın..."
                        />

                        {cancelError && (
                            <div className="form-message">
                                {cancelError}
                            </div>
                        )}

                        <div className="form-actions">
                            <button
                                className="cancel-button"
                                onClick={closeCancelModal}
                                disabled={submitting}
                            >
                                Vazgeç
                            </button>

                            <button
                                className="danger-button"
                                onClick={submitCancellation}
                                disabled={submitting}
                            >
                                {submitting
                                    ? 'Gönderiliyor...'
                                    : 'İptal Onayına Gönder'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function OperationPanel({
                            requests,
                            loading,
                            error,
                            onUpdated
                        }) {
    const [reasons, setReasons] = useState({});
    const [selectedRequest, setSelectedRequest] =
        useState(null);
    const [decisionType, setDecisionType] =
        useState('');
    const [decisionNote, setDecisionNote] =
        useState('');
    const [decisionError, setDecisionError] =
        useState('');
    const [submitting, setSubmitting] =
        useState(false);

    const [workflowRequest, setWorkflowRequest] =
        useState(null);
    const [workflowAction, setWorkflowAction] =
        useState('');
    const [workflowNote, setWorkflowNote] =
        useState('');
    const [workflowError, setWorkflowError] =
        useState('');
    const [workflowSubmitting, setWorkflowSubmitting] =
        useState(false);

    const cancellationRequests = requests.filter((request) => {
        const status =
            request.status?.toLocaleLowerCase('tr-TR');

        return status === 'iptal onayı bekliyor';
    });

    const operationRequests = requests.filter((request) => {
        const status =
            request.status?.toLocaleLowerCase('tr-TR');

        return request.workflowType === 'OPERATION_REVIEW' &&
            [
                'beklemede',
                'inceleniyor',
                'eksik bilgi'
            ].includes(status);
    });

    useEffect(() => {
        const loadReasons = async () => {
            const loadedReasons = {};

            await Promise.all(
                cancellationRequests.map(async (request) => {
                    try {
                        const history =
                            await requestService.getRequestHistory(
                                request.id
                            );

                        const cancellationRecord =
                            history.find(
                                (item) =>
                                    item.newStatusId === 7 ||
                                    item.newStatus ===
                                    'İptal Onayı Bekliyor'
                            );

                        loadedReasons[request.id] =
                            cancellationRecord?.notes ||
                            'İptal nedeni bulunamadı.';
                    } catch {
                        loadedReasons[request.id] =
                            'İptal nedeni alınamadı.';
                    }
                })
            );

            setReasons(loadedReasons);
        };

        if (cancellationRequests.length > 0) {
            loadReasons();
        } else {
            setReasons({});
        }
    }, [requests]);

    const openWorkflowModal = (request, action) => {
        setWorkflowRequest(request);
        setWorkflowAction(action);
        setWorkflowNote('');
        setWorkflowError('');
    };

    const closeWorkflowModal = () => {
        setWorkflowRequest(null);
        setWorkflowAction('');
        setWorkflowNote('');
        setWorkflowError('');
    };

    const submitWorkflowDecision = async () => {
        const statusByAction = {
            review: 'İnceleniyor',
            complete: 'Tamamlandı',
            missing: 'Eksik Bilgi',
            reject: 'Reddedildi'
        };

        const defaultNotes = {
            review: 'Talep operasyon tarafından incelemeye alındı.',
            complete: 'Kredi ön başvurusu operasyon tarafından ön onaylandı.'
        };

        if (
            ['missing', 'reject'].includes(workflowAction) &&
            !workflowNote.trim()
        ) {
            setWorkflowError(
                workflowAction === 'missing'
                    ? 'Eksik olan bilgileri açıklamalısınız.'
                    : 'Reddetme nedenini açıklamalısınız.'
            );
            return;
        }

        try {
            setWorkflowSubmitting(true);
            setWorkflowError('');

            await requestService.updateRequestStatus(
                workflowRequest.id,
                statusByAction[workflowAction],
                workflowNote.trim() || defaultNotes[workflowAction]
            );

            closeWorkflowModal();
            await onUpdated();
        } catch (err) {
            setWorkflowError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Talep durumu güncellenemedi.'
            );
        } finally {
            setWorkflowSubmitting(false);
        }
    };

    const openDecisionModal = (request, type) => {
        setSelectedRequest(request);
        setDecisionType(type);
        setDecisionNote('');
        setDecisionError('');
    };

    const closeDecisionModal = () => {
        setSelectedRequest(null);
        setDecisionType('');
        setDecisionNote('');
        setDecisionError('');
    };

    const submitDecision = async () => {
        if (
            decisionType === 'reject' &&
            !decisionNote.trim()
        ) {
            setDecisionError(
                'İptal talebini reddetme nedeni zorunludur.'
            );
            return;
        }

        try {
            setSubmitting(true);
            setDecisionError('');

            if (decisionType === 'approve') {
                await requestService.approveCancellation(
                    selectedRequest.id,
                    decisionNote.trim()
                );
            } else {
                await requestService.rejectCancellation(
                    selectedRequest.id,
                    decisionNote.trim()
                );
            }

            closeDecisionModal();
            await onUpdated();
        } catch (err) {
            setDecisionError(
                err.response?.data?.message ||
                'İşlem gerçekleştirilemedi.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const workflowTitles = {
        review: 'Talebi İncelemeye Al',
        complete: 'Kredi Ön Başvurusunu Onayla',
        missing: 'Eksik Bilgi İste',
        reject: 'Talebi Reddet'
    };

    const workflowNoteLabels = {
        review: 'Operasyon notu (isteğe bağlı)',
        complete: 'Tamamlama notu (isteğe bağlı)',
        missing: 'Eksik bilgiler',
        reject: 'Reddetme nedeni'
    };

    return (
        <>
            <header className="topbar">
                <div>
                    <h1>Operasyon Paneli</h1>
                    <p>
                        Operasyona yönlendirilen talepleri inceleyin
                    </p>
                </div>
            </header>

            <section className="stats">
                <StatCard
                    title="İşlem Bekleyen"
                    value={operationRequests.length}
                    className="waiting"
                />

                <StatCard
                    title="İncelenen"
                    value={
                        operationRequests.filter(
                            (request) =>
                                request.status === 'İnceleniyor'
                        ).length
                    }
                    className="reviewing"
                />

                <StatCard
                    title="İptal Onayı Bekleyen"
                    value={cancellationRequests.length}
                    className="waiting"
                />

                <StatCard
                    title="İptal Edilen"
                    value={
                        requests.filter(
                            (request) =>
                                request.status ===
                                'İptal Edildi'
                        ).length
                    }
                    className="completed"
                />
            </section>

            <section className="request-panel operation-work-panel">
                <div className="panel-header">
                    <h2>İşlem Bekleyen Talepler</h2>
                    <p>Toplam {operationRequests.length} talep</p>
                </div>

                {loading && (
                    <div className="message">
                        Talepler yükleniyor...
                    </div>
                )}

                {error && (
                    <div className="message error">{error}</div>
                )}

                {!loading && !error &&
                    operationRequests.length === 0 && (
                        <div className="message">
                            Operasyon işlemi bekleyen talep yok.
                        </div>
                    )}

                {!loading && !error &&
                    operationRequests.length > 0 && (
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                <tr>
                                    <th>Talep No</th>
                                    <th>Müşteri</th>
                                    <th>Oluşturan</th>
                                    <th>Talep Türü</th>
                                    <th>Açıklama</th>
                                    <th>Durum</th>
                                    <th>İşlem</th>
                                </tr>
                                </thead>

                                <tbody>
                                {operationRequests.map((request) => (
                                    <tr key={request.id}>
                                        <td>
                                            {request.requestNo ||
                                                `#${request.id}`}
                                        </td>
                                        <td>
                                            {request.customer
                                                ? `${request.customer.firstName} ${request.customer.lastName}`
                                                : '-'}
                                        </td>
                                        <td>
                                            {request.createdBy
                                                ? `${request.createdBy.firstName} ${request.createdBy.lastName}`
                                                : '-'}
                                        </td>
                                        <td>{request.requestType || '-'}</td>
                                        <td className="operation-description">
                                            {request.description || '-'}
                                        </td>
                                        <td>
                                            <span className="status-badge">
                                                {request.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="operation-actions operation-work-actions">
                                                {request.status === 'Beklemede' && (
                                                    <button
                                                        className="review-button"
                                                        onClick={() =>
                                                            openWorkflowModal(
                                                                request,
                                                                'review'
                                                            )
                                                        }
                                                    >
                                                        İncele
                                                    </button>
                                                )}

                                                <button
                                                    className="approve-button"
                                                    onClick={() =>
                                                        openWorkflowModal(
                                                            request,
                                                            'complete'
                                                        )
                                                    }
                                                >
                                                    Ön Onayla
                                                </button>

                                                <button
                                                    className="missing-button"
                                                    onClick={() =>
                                                        openWorkflowModal(
                                                            request,
                                                            'missing'
                                                        )
                                                    }
                                                >
                                                    Eksik Bilgi
                                                </button>

                                                <button
                                                    className="reject-button"
                                                    onClick={() =>
                                                        openWorkflowModal(
                                                            request,
                                                            'reject'
                                                        )
                                                    }
                                                >
                                                    Reddet
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            <section className="request-panel">
                <div className="panel-header">
                    <h2>
                        İptal Onayı Bekleyen Talepler
                    </h2>

                    <p>
                        Toplam {cancellationRequests.length} talep
                    </p>
                </div>

                {loading && (
                    <div className="message">
                        Talepler yükleniyor...
                    </div>
                )}

                {error && (
                    <div className="message error">
                        {error}
                    </div>
                )}

                {!loading &&
                    !error &&
                    cancellationRequests.length === 0 && (
                        <div className="message">
                            İptal onayı bekleyen talep yok.
                        </div>
                    )}

                {!loading &&
                    !error &&
                    cancellationRequests.length > 0 && (
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                <tr>
                                    <th>Talep No</th>
                                    <th>Müşteri</th>
                                    <th>Talep Türü</th>
                                    <th>İptal Nedeni</th>
                                    <th>Durum</th>
                                    <th>İşlem</th>
                                </tr>
                                </thead>

                                <tbody>
                                {cancellationRequests.map((request) => (
                                    <tr key={request.id}>
                                        <td>
                                            {request.requestNo ||
                                                `#${request.id}`}
                                        </td>

                                        <td>
                                            {request.customer
                                                ? `${request.customer.firstName} ${request.customer.lastName}`
                                                : '-'}
                                        </td>

                                        <td>
                                            {request.requestType || '-'}
                                        </td>

                                        <td className="reason-cell">
                                            {reasons[request.id] ||
                                                'Yükleniyor...'}
                                        </td>

                                        <td>
                                            <span className="status-badge status-cancel-pending">
                                                İptal Onayı Bekliyor
                                            </span>
                                        </td>

                                        <td>
                                            <div className="operation-actions">
                                                <button
                                                    className="approve-button"
                                                    onClick={() =>
                                                        openDecisionModal(
                                                            request,
                                                            'approve'
                                                        )
                                                    }
                                                >
                                                    Onayla
                                                </button>

                                                <button
                                                    className="reject-button"
                                                    onClick={() =>
                                                        openDecisionModal(
                                                            request,
                                                            'reject'
                                                        )
                                                    }
                                                >
                                                    Reddet
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
            </section>

            {workflowRequest && (
                <div className="modal-backdrop">
                    <div className="cancel-modal operation-decision-modal">
                        <h3>{workflowTitles[workflowAction]}</h3>

                        <p>
                            <strong>
                                {workflowRequest.requestNo ||
                                    `#${workflowRequest.id}`}
                            </strong>{' '}
                            numaralı talep için işlem yapıyorsunuz.
                        </p>

                        <div className="operation-request-summary">
                            <span>{workflowRequest.requestType}</span>
                            <strong>{workflowRequest.description}</strong>

                            {workflowRequest.creditType && (
                                <div className="operation-credit-summary">
                                    <span>
                                        Tutar: <strong>{formatMoney(workflowRequest.requestedAmount)}</strong>
                                    </span>
                                    <span>
                                        Vade: <strong>{workflowRequest.termMonths} ay</strong>
                                    </span>
                                    <span>
                                        Gelir: <strong>{formatMoney(workflowRequest.monthlyIncome)}</strong>
                                    </span>
                                </div>
                            )}
                        </div>

                        <label className="decision-label">
                            {workflowNoteLabels[workflowAction]}
                        </label>

                        <textarea
                            rows="4"
                            value={workflowNote}
                            onChange={(event) =>
                                setWorkflowNote(event.target.value)
                            }
                            placeholder={
                                ['missing', 'reject'].includes(
                                    workflowAction
                                )
                                    ? 'Açıklama yazılması zorunludur...'
                                    : 'İsterseniz işlem notu yazın...'
                            }
                        />

                        {workflowError && (
                            <div className="form-message">
                                {workflowError}
                            </div>
                        )}

                        <div className="form-actions">
                            <button
                                className="cancel-button"
                                onClick={closeWorkflowModal}
                                disabled={workflowSubmitting}
                            >
                                Vazgeç
                            </button>

                            <button
                                className={
                                    workflowAction === 'reject'
                                        ? 'danger-button'
                                        : 'approve-button'
                                }
                                onClick={submitWorkflowDecision}
                                disabled={workflowSubmitting}
                            >
                                {workflowSubmitting
                                    ? 'İşleniyor...'
                                    : 'İşlemi Kaydet'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {selectedRequest && (
                <div className="modal-backdrop">
                    <div className="cancel-modal">
                        <h3>
                            {decisionType === 'approve'
                                ? 'İptali Onayla'
                                : 'İptali Reddet'}
                        </h3>

                        <p>
                            <strong>
                                {selectedRequest.requestNo}
                            </strong>{' '}
                            numaralı talep için karar veriyorsunuz.
                        </p>

                        <div className="cancellation-reason-box">
                            <span>
                                Müşteri temsilcisinin iptal nedeni
                            </span>

                            <strong>
                                {reasons[selectedRequest.id]}
                            </strong>
                        </div>

                        <label className="decision-label">
                            {decisionType === 'approve'
                                ? 'Operasyon notu (isteğe bağlı)'
                                : 'Reddetme nedeni'}
                        </label>

                        <textarea
                            rows="4"
                            value={decisionNote}
                            onChange={(event) =>
                                setDecisionNote(event.target.value)
                            }
                            placeholder={
                                decisionType === 'approve'
                                    ? 'İsterseniz açıklama yazın...'
                                    : 'Reddetme nedenini yazın...'
                            }
                        />

                        {decisionError && (
                            <div className="form-message">
                                {decisionError}
                            </div>
                        )}

                        <div className="form-actions">
                            <button
                                className="cancel-button"
                                onClick={closeDecisionModal}
                                disabled={submitting}
                            >
                                Vazgeç
                            </button>

                            <button
                                className={
                                    decisionType === 'approve'
                                        ? 'approve-button'
                                        : 'danger-button'
                                }
                                onClick={submitDecision}
                                disabled={submitting}
                            >
                                {submitting
                                    ? 'İşleniyor...'
                                    : decisionType === 'approve'
                                        ? 'İptali Onayla'
                                        : 'İptali Reddet'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function StatCard({
                      title,
                      value,
                      className = ''
                  }) {
    return (
        <div className={`stat-card ${className}`}>
            <span>{title}</span>
            <strong>{value}</strong>
        </div>
    );
}
function getRoleLabel(role) {
    if (role === 'AGENT') {
        return 'Müşteri Temsilcisi';
    }

    if (role === 'OPERATION') {
        return 'Operasyon Yetkilisi';
    }

    if (role === 'ADMIN') {
        return 'Sistem Yöneticisi';
    }

    return role;
}
function maskTckn(tckn = '') {
    if (tckn.length !== 11) {
        return tckn;
    }

    return `${tckn.slice(0, 3)}*****${tckn.slice(-3)}`;
}

function formatRequestDate(dateValue) {
    if (!dateValue) return '-';

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return '-';

    return date.toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatMoney(value) {
    const amount = Number(value);

    if (!Number.isFinite(amount)) return '-';

    return amount.toLocaleString('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

function getStatusClass(status = '') {
    const value =
        status.toLocaleLowerCase('tr-TR');

    if (
        value === 'beklemede' ||
        value === 'pending'
    ) {
        return 'status-waiting';
    }

    if (
        value === 'inceleniyor' ||
        value === 'in review'
    ) {
        return 'status-reviewing';
    }

    if (
        value === 'tamamlandı' ||
        value === 'completed'
    ) {
        return 'status-completed';
    }

    if (
        value === 'reddedildi' ||
        value === 'rejected'
    ) {
        return 'status-rejected';
    }

    if (value === 'iptal onayı bekliyor') {
        return 'status-cancel-pending';
    }

    if (
        value === 'iptal edildi' ||
        value === 'canceled'
    ) {
        return 'status-canceled';
    }

    return 'status-default';
}

export default CallCenterApp;