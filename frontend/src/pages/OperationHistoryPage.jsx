import { useEffect, useMemo, useState } from 'react';
import { requestService } from '../services/requestService';
import '../styles/operationHistory.css';

const FINAL_STATUSES = [
    'tamamlandı',
    'reddedildi',
    'iptal edildi'
];

function normalize(value) {
    return String(value || '')
        .trim()
        .toLocaleLowerCase('tr-TR');
}

function customerName(request) {
    const customer = request?.customer;

    if (!customer) return '-';

    return [
        customer.firstName || customer.name,
        customer.lastName || customer.surname
    ].filter(Boolean).join(' ') || customer.customerNo || '-';
}

function agentName(request) {
    const agent = request?.createdBy;

    if (!agent) return '-';

    return [agent.firstName, agent.lastName]
        .filter(Boolean)
        .join(' ') || agent.username || '-';
}

function formatDate(value) {
    if (!value) return '-';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '-';

    return date.toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function statusClass(status) {
    const normalized = normalize(status);

    if (normalized === 'tamamlandı') return 'completed';
    if (normalized === 'reddedildi') return 'rejected';
    if (normalized === 'iptal edildi') return 'canceled';

    return 'default';
}

function workflowLabel(workflowType) {
    if (workflowType === 'AGENT_ACTION') return 'Anlık İşlem';
    if (workflowType === 'OPERATION_REVIEW') return 'Operasyon İncelemesi';
    return workflowType || '-';
}

function latestHistory(history) {
    if (!Array.isArray(history) || history.length === 0) {
        return null;
    }

    return [...history].sort(
        (first, second) =>
            new Date(second.changedAt || 0) -
            new Date(first.changedAt || 0)
    )[0];
}

export default function OperationHistoryPage({
                                                 requests = [],
                                                 loading,
                                                 error
                                             }) {
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [agentFilter, setAgentFilter] = useState('ALL');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [sortDirection, setSortDirection] = useState('DESC');
    const [histories, setHistories] = useState({});
    const [historyErrors, setHistoryErrors] = useState({});
    const [selectedRequest, setSelectedRequest] = useState(null);

    const completedRequests = useMemo(
        () => requests.filter((request) =>
            FINAL_STATUSES.includes(normalize(request.status))
        ),
        [requests]
    );

    useEffect(() => {
        let active = true;

        const missingRequests = requests.filter(
            (request) =>
                !Object.prototype.hasOwnProperty.call(
                    histories,
                    request.id
                )
        );

        if (missingRequests.length === 0) return undefined;

        Promise.all(
            missingRequests.map(async (request) => {
                try {
                    const history =
                        await requestService.getRequestHistory(request.id);

                    return {
                        id: request.id,
                        history: Array.isArray(history) ? history : [],
                        failed: false
                    };
                } catch {
                    return {
                        id: request.id,
                        history: [],
                        failed: true
                    };
                }
            })
        ).then((results) => {
            if (!active) return;

            setHistories((current) => {
                const next = { ...current };

                results.forEach((result) => {
                    next[result.id] = result.history;
                });

                return next;
            });

            setHistoryErrors((current) => {
                const next = { ...current };

                results.forEach((result) => {
                    if (result.failed) {
                        next[result.id] = true;
                    }
                });

                return next;
            });
        });

        return () => {
            active = false;
        };
    }, [requests]);

    const agents = useMemo(() => {
        const values = new Set(
            completedRequests
                .map(agentName)
                .filter((value) => value !== '-')
        );

        return [...values].sort((a, b) => a.localeCompare(b, 'tr'));
    }, [completedRequests]);

    const requestTypes = useMemo(() => {
        const values = new Set(
            completedRequests
                .map((request) => request.requestType)
                .filter(Boolean)
        );

        return [...values].sort((a, b) => a.localeCompare(b, 'tr'));
    }, [completedRequests]);

    const filteredRequests = useMemo(() => {
        const search = normalize(searchText);

        return completedRequests
            .filter((request) => {
                if (statusFilter === 'ALL') return true;
                return normalize(request.status) === normalize(statusFilter);
            })
            .filter((request) => {
                if (agentFilter === 'ALL') return true;
                return agentName(request) === agentFilter;
            })
            .filter((request) => {
                if (typeFilter === 'ALL') return true;
                return request.requestType === typeFilter;
            })
            .filter((request) => {
                if (!search) return true;

                const history = latestHistory(histories[request.id]);

                return normalize([
                    request.requestNo,
                    customerName(request),
                    agentName(request),
                    request.requestType,
                    request.description,
                    request.status,
                    history?.notes
                ].join(' ')).includes(search);
            })
            .sort((first, second) => {
                const firstDate = new Date(
                    first.updatedAt || first.updatedDate || first.createdAt || 0
                );

                const secondDate = new Date(
                    second.updatedAt || second.updatedDate || second.createdAt || 0
                );

                return sortDirection === 'DESC'
                    ? secondDate - firstDate
                    : firstDate - secondDate;
            });
    }, [
        completedRequests,
        searchText,
        statusFilter,
        agentFilter,
        typeFilter,
        sortDirection,
        histories
    ]);

    const cancellationDecisions = useMemo(() => {
        return requests
            .flatMap((request) =>
                (histories[request.id] || [])
                    .filter((record) => {
                        const note = normalize(record.notes);
                        const newStatus = normalize(record.newStatus);

                        return newStatus === 'iptal edildi' ||
                            note.includes('iptal talebi reddedildi');
                    })
                    .map((record) => ({
                        request,
                        record,
                        decision: normalize(record.newStatus) === 'iptal edildi'
                            ? 'Onaylandı'
                            : 'Reddedildi'
                    }))
            )
            .sort(
                (first, second) =>
                    new Date(second.record.changedAt || 0) -
                    new Date(first.record.changedAt || 0)
            );
    }, [requests, histories]);

    const countStatus = (status) =>
        completedRequests.filter(
            (request) => normalize(request.status) === normalize(status)
        ).length;

    const resetFilters = () => {
        setSearchText('');
        setStatusFilter('ALL');
        setAgentFilter('ALL');
        setTypeFilter('ALL');
        setSortDirection('DESC');
    };

    return (
        <div className="operation-history-page">
            <header className="operation-history-topbar">
                <div>
                    <h1>İşlem Geçmişi</h1>
                    <p>Tamamlanan, reddedilen ve iptal edilen talepleri inceleyin.</p>
                </div>
            </header>

            <section className="operation-history-stats">
                <div className="operation-history-stat completed">
                    <span>Tamamlanan</span>
                    <strong>{countStatus('Tamamlandı')}</strong>
                </div>

                <div className="operation-history-stat rejected">
                    <span>Reddedilen</span>
                    <strong>{countStatus('Reddedildi')}</strong>
                </div>

                <div className="operation-history-stat canceled">
                    <span>İptal Edilen</span>
                    <strong>{countStatus('İptal Edildi')}</strong>
                </div>

                <div className="operation-history-stat decisions">
                    <span>İptal Kararları</span>
                    <strong>{cancellationDecisions.length}</strong>
                </div>
            </section>

            <section className="operation-history-panel">
                <div className="operation-history-panel-header">
                    <div>
                        <h2>Sonuçlanan İşlemler</h2>
                        <p>{filteredRequests.length} kayıt gösteriliyor</p>
                    </div>

                    <div className="operation-history-filters">
                        <input
                            type="search"
                            value={searchText}
                            onChange={(event) => setSearchText(event.target.value)}
                            placeholder="Talep, müşteri veya temsilci ara"
                        />

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                        >
                            <option value="ALL">Tüm sonuçlar</option>
                            <option value="Tamamlandı">Tamamlandı</option>
                            <option value="Reddedildi">Reddedildi</option>
                            <option value="İptal Edildi">İptal Edildi</option>
                        </select>

                        <select
                            value={agentFilter}
                            onChange={(event) => setAgentFilter(event.target.value)}
                        >
                            <option value="ALL">Tüm temsilciler</option>
                            {agents.map((agent) => (
                                <option key={agent} value={agent}>{agent}</option>
                            ))}
                        </select>

                        <select
                            value={typeFilter}
                            onChange={(event) => setTypeFilter(event.target.value)}
                        >
                            <option value="ALL">Tüm işlem türleri</option>
                            {requestTypes.map((type) => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>

                        <select
                            value={sortDirection}
                            onChange={(event) => setSortDirection(event.target.value)}
                        >
                            <option value="DESC">En yeni önce</option>
                            <option value="ASC">En eski önce</option>
                        </select>

                        <button type="button" onClick={resetFilters}>
                            Filtreleri Temizle
                        </button>
                    </div>
                </div>

                {loading && (
                    <div className="operation-history-message">
                        Kayıtlar yükleniyor...
                    </div>
                )}

                {error && (
                    <div className="operation-history-message error">
                        {error}
                    </div>
                )}

                {!loading && filteredRequests.length === 0 && (
                    <div className="operation-history-message">
                        Filtrelere uygun sonuçlanmış işlem bulunamadı.
                    </div>
                )}

                {!loading && filteredRequests.length > 0 && (
                    <div className="operation-history-table-wrapper">
                        <table className="operation-history-table">
                            <thead>
                            <tr>
                                <th>Talep No</th>
                                <th>Müşteri</th>
                                <th>Temsilci</th>
                                <th>İşlem Türü</th>
                                <th>Son Durum</th>
                                <th>Son İşlem Notu</th>
                                <th>Tarih</th>
                                <th>Detay</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredRequests.map((request) => {
                                const lastRecord = latestHistory(
                                    histories[request.id]
                                );

                                return (
                                    <tr key={request.id}>
                                        <td>{request.requestNo || `#${request.id}`}</td>
                                        <td>{customerName(request)}</td>
                                        <td>{agentName(request)}</td>
                                        <td>{request.requestType || '-'}</td>
                                        <td>
                                                <span
                                                    className={`operation-history-status ${statusClass(request.status)}`}
                                                >
                                                    {request.status}
                                                </span>
                                        </td>
                                        <td className="operation-history-note">
                                            {historyErrors[request.id]
                                                ? 'İşlem notu alınamadı.'
                                                : lastRecord?.notes || 'Not bulunmuyor.'}
                                        </td>
                                        <td>
                                            {formatDate(
                                                request.updatedAt ||
                                                request.updatedDate ||
                                                lastRecord?.changedAt
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className="operation-history-detail-button"
                                                onClick={() => setSelectedRequest(request)}
                                            >
                                                Görüntüle
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="operation-history-panel operation-decision-history-panel">
                <div className="operation-history-panel-header">
                    <div>
                        <h2>İptal Karar Geçmişi</h2>
                        <p>
                            Onaylanan ve reddedilen iptal istekleri burada kalıcı olarak görünür.
                        </p>
                    </div>
                </div>

                {cancellationDecisions.length === 0 ? (
                    <div className="operation-history-message">
                        Henüz sonuçlandırılmış bir iptal isteği bulunmuyor.
                    </div>
                ) : (
                    <div className="operation-history-table-wrapper">
                        <table className="operation-history-table">
                            <thead>
                            <tr>
                                <th>Talep No</th>
                                <th>Müşteri</th>
                                <th>Temsilci</th>
                                <th>Karar</th>
                                <th>Karar Notu</th>
                                <th>Karar Tarihi</th>
                                <th>Talebin Şu Anki Durumu</th>
                            </tr>
                            </thead>

                            <tbody>
                            {cancellationDecisions.map(({ request, record, decision }) => (
                                <tr key={`${request.id}-${record.historyId}`}>
                                    <td>{request.requestNo || `#${request.id}`}</td>
                                    <td>{customerName(request)}</td>
                                    <td>{agentName(request)}</td>
                                    <td>
                                            <span
                                                className={`operation-history-decision ${
                                                    decision === 'Onaylandı'
                                                        ? 'approved'
                                                        : 'rejected'
                                                }`}
                                            >
                                                {decision}
                                            </span>
                                    </td>
                                    <td className="operation-history-note">
                                        {record.notes || 'Karar notu bulunmuyor.'}
                                    </td>
                                    <td>{formatDate(record.changedAt)}</td>
                                    <td>{request.status || '-'}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {selectedRequest && (
                <div
                    className="operation-history-backdrop"
                    onMouseDown={() => setSelectedRequest(null)}
                >
                    <div
                        className="operation-history-modal"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="operation-history-modal-heading">
                            <div>
                                <h2>
                                    {selectedRequest.requestNo ||
                                        `Talep #${selectedRequest.id}`}
                                </h2>
                                <p>{selectedRequest.requestType}</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedRequest(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="operation-history-summary">
                            <div><span>Müşteri</span><strong>{customerName(selectedRequest)}</strong></div>
                            <div><span>Temsilci</span><strong>{agentName(selectedRequest)}</strong></div>
                            <div><span>Akış</span><strong>{workflowLabel(selectedRequest.workflowType)}</strong></div>
                            <div><span>Son Durum</span><strong>{selectedRequest.status}</strong></div>
                        </div>

                        <div className="operation-history-description">
                            <span>Açıklama</span>
                            <p>{selectedRequest.description || '-'}</p>
                        </div>

                        <div className="operation-history-timeline">
                            <h3>Durum Geçmişi</h3>

                            {historyErrors[selectedRequest.id] && (
                                <p className="operation-history-inline-error">
                                    Durum geçmişi alınamadı.
                                </p>
                            )}

                            {!historyErrors[selectedRequest.id] &&
                                !histories[selectedRequest.id] && (
                                    <p>Durum geçmişi yükleniyor...</p>
                                )}

                            {histories[selectedRequest.id]?.map((record) => (
                                <div
                                    className="operation-history-timeline-item"
                                    key={record.historyId}
                                >
                                    <div>
                                        <strong>{record.newStatus}</strong>
                                        <span>{formatDate(record.changedAt)}</span>
                                    </div>
                                    <p>{record.notes || 'Not bulunmuyor.'}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}