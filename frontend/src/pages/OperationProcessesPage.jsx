import { useEffect, useMemo, useState } from 'react';
import { processDefinitionService } from '../services/processDefinitionService';
import '../styles/process-management.css';

const emptyStep = () => ({
    title: '',
    instruction: '',
    stepType: 'CHECKBOX',
    optionsText: '',
    isRequired: true
});

const emptyProcess = () => ({
    name: '',
    category: '',
    description: '',
    workflowType: 'AGENT_ACTION',
    steps: [emptyStep()]
});

function OperationProcessesPage() {
    const [processes, setProcesses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [workflowFilter, setWorkflowFilter] = useState('ALL');
    const [onlyActive, setOnlyActive] = useState(false);
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [form, setForm] = useState(emptyProcess());
    const [newStep, setNewStep] = useState(emptyStep());
    const [saving, setSaving] = useState(false);

    const loadProcesses = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await processDefinitionService.getProcesses();
            setProcesses(Array.isArray(data) ? data : []);

            if (selectedProcess) {
                const refreshed = data.find(
                    (item) => item.id === selectedProcess.id
                );
                setSelectedProcess(refreshed || null);
            }
        } catch (err) {
            setError(getErrorMessage(err, 'İşlem kataloğu alınamadı.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProcesses();
    }, []);

    const filteredProcesses = useMemo(() => {
        const normalizedSearch = search
            .trim()
            .toLocaleLowerCase('tr-TR');

        return processes.filter((process) => {
            const matchesSearch = !normalizedSearch || [
                process.name,
                process.category,
                process.description
            ].some((value) =>
                String(value || '')
                    .toLocaleLowerCase('tr-TR')
                    .includes(normalizedSearch)
            );

            const matchesWorkflow = workflowFilter === 'ALL'
                || process.workflowType === workflowFilter;

            const matchesActive = !onlyActive || process.isActive;

            return matchesSearch && matchesWorkflow && matchesActive;
        });
    }, [processes, search, workflowFilter, onlyActive]);

    const counts = {
        total: processes.length,
        active: processes.filter((item) => item.isActive).length,
        agent: processes.filter(
            (item) => item.workflowType === 'AGENT_ACTION'
        ).length,
        operation: processes.filter(
            (item) => item.workflowType === 'OPERATION_REVIEW'
        ).length
    };

    const updateFormStep = (index, field, value) => {
        setForm((current) => ({
            ...current,
            steps: current.steps.map((step, stepIndex) =>
                stepIndex === index
                    ? { ...step, [field]: value }
                    : step
            )
        }));
    };

    const addFormStep = () => {
        setForm((current) => ({
            ...current,
            steps: [...current.steps, emptyStep()]
        }));
    };

    const removeFormStep = (index) => {
        setForm((current) => ({
            ...current,
            steps: current.steps.filter((_, stepIndex) => stepIndex !== index)
        }));
    };

    const handleCreateProcess = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError('');

            await processDefinitionService.createProcess({
                ...form,
                actionCode: form.workflowType === 'OPERATION_REVIEW'
                    ? 'SEND_TO_OPERATION'
                    : 'NONE',
                steps: form.steps.map((step) => ({
                    ...step,
                    optionsText: step.stepType === 'SELECT'
                        ? step.optionsText
                        : null
                }))
            });

            setForm(emptyProcess());
            setShowCreateModal(false);
            await loadProcesses();
        } catch (err) {
            setError(getErrorMessage(err, 'İşlem oluşturulamadı.'));
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (process) => {
        try {
            setError('');
            await processDefinitionService.updateActiveStatus(
                process.id,
                !process.isActive
            );
            await loadProcesses();
        } catch (err) {
            setError(getErrorMessage(err, 'İşlem durumu değiştirilemedi.'));
        }
    };

    const handleAddStep = async (event) => {
        event.preventDefault();

        if (!selectedProcess) {
            return;
        }

        try {
            setSaving(true);
            setError('');

            await processDefinitionService.addStep(
                selectedProcess.id,
                {
                    ...newStep,
                    optionsText: newStep.stepType === 'SELECT'
                        ? newStep.optionsText
                        : null
                }
            );

            setNewStep(emptyStep());
            await loadProcesses();
        } catch (err) {
            setError(getErrorMessage(err, 'Yeni adım eklenemedi.'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="process-management-page">
            <header className="topbar process-management-header">
                <div>
                    <h1>İşlem Yönetimi</h1>
                    <p>Çağrı merkezi işlem türlerini ve adımlarını yönetin.</p>
                </div>

                <button
                    className="new-request-button"
                    onClick={() => {
                        setError('');
                        setForm(emptyProcess());
                        setShowCreateModal(true);
                    }}
                >
                    ＋ Yeni İşlem
                </button>
            </header>

            <section className="process-stats">
                <StatCard label="Toplam İşlem" value={counts.total} tone="blue" />
                <StatCard label="Aktif İşlem" value={counts.active} tone="green" />
                <StatCard label="Temsilci İşlemi" value={counts.agent} tone="cyan" />
                <StatCard label="Operasyon Onaylı" value={counts.operation} tone="orange" />
            </section>

            <section className="process-catalog-card">
                <div className="process-catalog-toolbar">
                    <div>
                        <h2>İşlem Kataloğu</h2>
                        <p>{filteredProcesses.length} işlem gösteriliyor</p>
                    </div>

                    <div className="process-filters">
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="İşlem veya kategori ara"
                        />

                        <select
                            value={workflowFilter}
                            onChange={(event) => setWorkflowFilter(event.target.value)}
                        >
                            <option value="ALL">Tüm akışlar</option>
                            <option value="AGENT_ACTION">Temsilci işlemleri</option>
                            <option value="OPERATION_REVIEW">Operasyon onaylı</option>
                        </select>

                        <label className="process-checkbox-filter">
                            <input
                                type="checkbox"
                                checked={onlyActive}
                                onChange={(event) => setOnlyActive(event.target.checked)}
                            />
                            Sadece aktifler
                        </label>
                    </div>
                </div>

                {error && <div className="process-error">{error}</div>}

                {loading && (
                    <div className="process-empty">İşlemler yükleniyor...</div>
                )}

                {!loading && filteredProcesses.length === 0 && (
                    <div className="process-empty">Filtreye uygun işlem bulunamadı.</div>
                )}

                {!loading && filteredProcesses.length > 0 && (
                    <div className="process-table-wrapper">
                        <table className="process-table">
                            <thead>
                            <tr>
                                <th>İşlem</th>
                                <th>Kategori</th>
                                <th>Akış</th>
                                <th>Adım</th>
                                <th>Durum</th>
                                <th>İşlem</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredProcesses.map((process) => (
                                <tr key={process.id}>
                                    <td>
                                        <strong>{process.name}</strong>
                                        <small>{process.description || 'Açıklama bulunmuyor'}</small>
                                    </td>
                                    <td>{process.category}</td>
                                    <td>
                                        <span className={`workflow-badge ${
                                            process.workflowType === 'AGENT_ACTION'
                                                ? 'agent'
                                                : 'operation'
                                        }`}>
                                            {getWorkflowLabel(process.workflowType)}
                                        </span>
                                    </td>
                                    <td>{process.steps?.length || 0}</td>
                                    <td>
                                        <span className={`process-status ${
                                            process.isActive ? 'active' : 'passive'
                                        }`}>
                                            {process.isActive ? 'Aktif' : 'Pasif'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="process-row-actions">
                                            <button
                                                className="process-detail-button"
                                                onClick={() => setSelectedProcess(process)}
                                            >
                                                Detay
                                            </button>
                                            <button
                                                className={process.isActive
                                                    ? 'process-passive-button'
                                                    : 'process-active-button'}
                                                onClick={() => handleToggleActive(process)}
                                            >
                                                {process.isActive ? 'Pasif Yap' : 'Aktif Yap'}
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

            {showCreateModal && (
                <div className="process-modal-overlay">
                    <div className="process-modal process-create-modal">
                        <ModalHeader
                            title="Yeni İşlem Oluştur"
                            subtitle="İşlem bilgilerini ve uygulanacak adımları belirleyin."
                            onClose={() => setShowCreateModal(false)}
                        />

                        <form onSubmit={handleCreateProcess}>
                            <div className="process-form-grid">
                                <FormField label="İşlem adı">
                                    <input
                                        required
                                        value={form.name}
                                        onChange={(event) => setForm({
                                            ...form,
                                            name: event.target.value
                                        })}
                                    />
                                </FormField>

                                <FormField label="Kategori">
                                    <input
                                        required
                                        value={form.category}
                                        placeholder="Örn: Kart İşlemleri"
                                        onChange={(event) => setForm({
                                            ...form,
                                            category: event.target.value
                                        })}
                                    />
                                </FormField>

                                <FormField label="İşlem akışı">
                                    <select
                                        value={form.workflowType}
                                        onChange={(event) => setForm({
                                            ...form,
                                            workflowType: event.target.value
                                        })}
                                    >
                                        <option value="AGENT_ACTION">
                                            Temsilci anında tamamlar
                                        </option>
                                        <option value="OPERATION_REVIEW">
                                            Operasyon incelemesine gider
                                        </option>
                                    </select>
                                </FormField>

                                <FormField label="Açıklama" wide>
                                    <textarea
                                        value={form.description}
                                        onChange={(event) => setForm({
                                            ...form,
                                            description: event.target.value
                                        })}
                                    />
                                </FormField>
                            </div>

                            <div className="process-step-builder-header">
                                <div>
                                    <h3>İşlem Adımları</h3>
                                    <p>Temsilcinin uygulayacağı sırayı belirleyin.</p>
                                </div>
                                <button type="button" onClick={addFormStep}>
                                    ＋ Adım Ekle
                                </button>
                            </div>

                            <div className="process-step-builder">
                                {form.steps.map((step, index) => (
                                    <StepEditor
                                        key={index}
                                        step={step}
                                        index={index}
                                        canRemove={form.steps.length > 1}
                                        onChange={updateFormStep}
                                        onRemove={removeFormStep}
                                    />
                                ))}
                            </div>

                            <div className="process-modal-actions">
                                <button
                                    type="button"
                                    className="process-cancel-button"
                                    onClick={() => setShowCreateModal(false)}
                                >
                                    Vazgeç
                                </button>
                                <button
                                    type="submit"
                                    className="process-save-button"
                                    disabled={saving}
                                >
                                    {saving ? 'Kaydediliyor...' : 'İşlemi Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedProcess && (
                <div className="process-modal-overlay">
                    <div className="process-modal process-detail-modal">
                        <ModalHeader
                            title={selectedProcess.name}
                            subtitle={`${selectedProcess.category} · ${getWorkflowLabel(
                                selectedProcess.workflowType
                            )}`}
                            onClose={() => setSelectedProcess(null)}
                        />

                        <div className="process-detail-description">
                            {selectedProcess.description || 'Açıklama bulunmuyor.'}
                        </div>

                        <div className="process-step-list">
                            {(selectedProcess.steps || []).map((step) => (
                                <div className="process-step-item" key={step.id}>
                                    <span>{step.stepOrder}</span>
                                    <div>
                                        <strong>{step.title}</strong>
                                        <p>{step.instruction || 'Ek açıklama yok.'}</p>
                                        <small>
                                            {getStepTypeLabel(step.stepType)}
                                            {step.isRequired ? ' · Zorunlu' : ' · İsteğe bağlı'}
                                        </small>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <form className="process-add-step-form" onSubmit={handleAddStep}>
                            <h3>Yeni Adım Ekle</h3>
                            <div className="process-form-grid">
                                <FormField label="Adım başlığı">
                                    <input
                                        required
                                        value={newStep.title}
                                        onChange={(event) => setNewStep({
                                            ...newStep,
                                            title: event.target.value
                                        })}
                                    />
                                </FormField>
                                <FormField label="Adım türü">
                                    <StepTypeSelect
                                        value={newStep.stepType}
                                        onChange={(value) => setNewStep({
                                            ...newStep,
                                            stepType: value
                                        })}
                                    />
                                </FormField>
                                <FormField label="Talimat" wide>
                                    <input
                                        value={newStep.instruction}
                                        onChange={(event) => setNewStep({
                                            ...newStep,
                                            instruction: event.target.value
                                        })}
                                    />
                                </FormField>
                                {newStep.stepType === 'SELECT' && (
                                    <FormField label="Seçenekler" wide>
                                        <input
                                            required
                                            value={newStep.optionsText}
                                            placeholder="Seçenek 1|Seçenek 2|Seçenek 3"
                                            onChange={(event) => setNewStep({
                                                ...newStep,
                                                optionsText: event.target.value
                                            })}
                                        />
                                    </FormField>
                                )}
                            </div>
                            <div className="process-modal-actions">
                                <button
                                    type="submit"
                                    className="process-save-button"
                                    disabled={saving}
                                >
                                    {saving ? 'Ekleniyor...' : 'Adımı Ekle'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ label, value, tone }) {
    return (
        <div className={`process-stat-card ${tone}`}>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

function ModalHeader({ title, subtitle, onClose }) {
    return (
        <div className="process-modal-header">
            <div>
                <h2>{title}</h2>
                <p>{subtitle}</p>
            </div>
            <button type="button" onClick={onClose}>×</button>
        </div>
    );
}

function FormField({ label, wide = false, children }) {
    return (
        <label className={wide ? 'process-form-field wide' : 'process-form-field'}>
            <span>{label}</span>
            {children}
        </label>
    );
}

function StepEditor({
                        step,
                        index,
                        canRemove,
                        onChange,
                        onRemove
                    }) {
    return (
        <div className="process-step-editor">
            <div className="process-step-editor-number">{index + 1}</div>
            <div className="process-step-editor-fields">
                <input
                    required
                    value={step.title}
                    placeholder="Adım başlığı"
                    onChange={(event) => onChange(index, 'title', event.target.value)}
                />
                <StepTypeSelect
                    value={step.stepType}
                    onChange={(value) => onChange(index, 'stepType', value)}
                />
                <input
                    value={step.instruction}
                    placeholder="Temsilciye gösterilecek talimat"
                    onChange={(event) => onChange(
                        index,
                        'instruction',
                        event.target.value
                    )}
                />
                {step.stepType === 'SELECT' && (
                    <input
                        required
                        value={step.optionsText}
                        placeholder="Seçenekleri | ile ayırın"
                        onChange={(event) => onChange(
                            index,
                            'optionsText',
                            event.target.value
                        )}
                    />
                )}
                <label className="process-required-checkbox">
                    <input
                        type="checkbox"
                        checked={step.isRequired}
                        onChange={(event) => onChange(
                            index,
                            'isRequired',
                            event.target.checked
                        )}
                    />
                    Zorunlu adım
                </label>
            </div>
            {canRemove && (
                <button
                    type="button"
                    className="process-remove-step"
                    onClick={() => onRemove(index)}
                >
                    Sil
                </button>
            )}
        </div>
    );
}

function StepTypeSelect({ value, onChange }) {
    return (
        <select value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="CHECKBOX">Kontrol kutusu</option>
            <option value="TEXT">Metin girişi</option>
            <option value="NUMBER">Sayı girişi</option>
            <option value="SMS">SMS doğrulaması</option>
            <option value="INFO">Bilgilendirme</option>
            <option value="SELECT">Seçim listesi</option>
        </select>
    );
}

function getWorkflowLabel(workflowType) {
    return workflowType === 'AGENT_ACTION'
        ? 'Temsilci tamamlar'
        : 'Operasyon onaylı';
}

function getStepTypeLabel(stepType) {
    const labels = {
        CHECKBOX: 'Kontrol kutusu',
        TEXT: 'Metin girişi',
        NUMBER: 'Sayı girişi',
        SMS: 'SMS doğrulaması',
        INFO: 'Bilgilendirme',
        SELECT: 'Seçim listesi'
    };

    return labels[stepType] || stepType;
}

function getErrorMessage(error, fallback) {
    return error.response?.data?.detail
        || error.response?.data?.message
        || error.message
        || fallback;
}

export default OperationProcessesPage;