package com.bank.callcenter.service;

import com.bank.callcenter.entity.ActivityLog;
import com.bank.callcenter.entity.Customer;
import com.bank.callcenter.entity.Request;
import com.bank.callcenter.entity.RequestStatusHistory;
import com.bank.callcenter.entity.User;
import com.bank.callcenter.repository.ActivityLogRepository;
import com.bank.callcenter.repository.CustomerRepository;
import com.bank.callcenter.repository.RequestRepository;
import com.bank.callcenter.repository.RequestStatusHistoryRepository;
import com.bank.callcenter.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RequestServiceImpl implements RequestService {

    private static final String AGENT_ACTION = "AGENT_ACTION";
    private static final String OPERATION_REVIEW = "OPERATION_REVIEW";

    private static final Set<String> ALLOWED_WORKFLOWS =
            Set.of(AGENT_ACTION, OPERATION_REVIEW);

    private final RequestRepository requestRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final RequestStatusHistoryRepository historyRepository;
    private final ActivityLogRepository logRepository;

    @Override
    @Transactional
    public Request createRequest(
            Request request,
            String creatorUsername) {

        User creator = userRepository
                .findByUsernameIgnoreCase(creatorUsername)
                .orElseThrow(() ->
                        new RuntimeException("Kullanıcı bulunamadı."));

        requireRole(creator, "AGENT");

        LocalDateTime now = LocalDateTime.now();

        String workflowType = normalizeWorkflowType(
                request.getWorkflowType()
        );

        request.setWorkflowType(workflowType);
        validateProcessData(request, workflowType);

        Customer customer = customerRepository
                .findById(request.getCustomer().getCustomerId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Müşteri bulunamadı."
                        )
                );

        request.setCustomer(customer);

        if (request.getVerificationCompleted() == null) {
            request.setVerificationCompleted(false);
        }

        if (request.getCustomerConsent() == null) {
            request.setCustomerConsent(false);
        }

        // Talebin temel bilgileri
        request.setCreatedBy(creator);
        request.setRequestNo(
                "REQ-" + System.currentTimeMillis()
        );

        String initialStatus = AGENT_ACTION.equals(workflowType)
                ? "Tamamlandı"
                : "Beklemede";

        Integer initialStatusId = AGENT_ACTION.equals(workflowType)
                ? 4
                : 1;

        request.setStatus(initialStatus);
        request.setStatusId(initialStatusId);

        request.setCreatedDate(now);
        request.setUpdatedDate(now);
        request.setCreatedAt(now);
        request.setUpdatedAt(now);

        if (AGENT_ACTION.equals(workflowType)) {
            if (!"BLOCKED".equalsIgnoreCase(
                    customer.getDigitalBankingStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Müşterinin aktif bir dijital bankacılık blokesi bulunmuyor."
                );
            }

            customer.setDigitalBankingStatus("ACTIVE");
            customer.setDigitalBlockReason(null);
            customerRepository.save(customer);
        }

        // Talebi kaydet
        Request savedRequest =
                requestRepository.save(request);

        // İlk durum geçmişini kaydet
        RequestStatusHistory history =
                new RequestStatusHistory();

        history.setRequest(savedRequest);

        history.setOldStatus(null);
        history.setOldStatusId(null);

        history.setNewStatus(initialStatus);
        history.setNewStatusId(initialStatusId);

        history.setChangedBy(creator);
        history.setNotes(
                AGENT_ACTION.equals(workflowType)
                        ? "İşlem müşteri temsilcisi tarafından görüşme sırasında tamamlandı."
                        : "Talep operasyon incelemesine gönderildi."
        );
        history.setChangedAt(now);

        historyRepository.save(history);

        // Denetim kaydı
        ActivityLog log = new ActivityLog();

        log.setUser(creator);
        log.setAction("CREATE");
        log.setActionType("CREATE");
        log.setEntityName("Request");
        log.setEntityId(savedRequest.getId());
        log.setDetails(
                "Yeni talep oluşturuldu. Tip: "
                        + savedRequest.getRequestType()
                        + ", Akış: "
                        + workflowType
        );
        log.setTimestamp(now);

        // Bütün zorunlu alanlar doldurulduktan sonra kaydet
        logRepository.save(log);

        return savedRequest;
    }

    @Override
    @Transactional
    public Request updateRequestStatus(
            Integer requestId,
            String newStatus,
            String changedByUsername,
            String notes) {
        if (newStatus == null || newStatus.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Talep durumu boş bırakılamaz."
            );
        }

        if (newStatus.equalsIgnoreCase("İptal Onayı Bekliyor")
                && (notes == null || notes.isBlank())) {

            throw new RuntimeException(
                    "İptal talebi oluşturmak için iptal nedeni zorunludur."
            );
        }
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Talep bulunamadı."));

        User modifier = userRepository
                .findByUsernameIgnoreCase(changedByUsername)
                .orElseThrow(() ->
                        new RuntimeException("Kullanıcı bulunamadı."));

        boolean cancellationRequest =
                newStatus.equalsIgnoreCase("İptal Onayı Bekliyor") ||
                        newStatus.equalsIgnoreCase("Cancellation Pending");

        if (cancellationRequest) {
            requireRole(modifier, "AGENT");

            String currentStatus = request.getStatus() == null
                    ? ""
                    : request.getStatus().trim();

            boolean cancellableStatus =
                    currentStatus.equalsIgnoreCase("Beklemede") ||
                            currentStatus.equalsIgnoreCase("Pending") ||
                            currentStatus.equalsIgnoreCase("İnceleniyor") ||
                            currentStatus.equalsIgnoreCase("In Review") ||
                            currentStatus.equalsIgnoreCase("Eksik Bilgi") ||
                            currentStatus.equalsIgnoreCase("Missing Info");

            if (!cancellableStatus) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Bu durumdaki talep için iptal isteği oluşturulamaz."
                );
            }

            if (request.getCreatedBy() == null ||
                    !request.getCreatedBy().getId().equals(modifier.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Yalnızca kendi oluşturduğunuz talep için iptal isteği gönderebilirsiniz."
                );
            }
        } else {
            requireRole(modifier, "OPERATION");

            if (!OPERATION_REVIEW.equals(
                    normalizeWorkflowType(request.getWorkflowType()))) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Temsilci tarafından tamamlanan işlem operasyon tarafından değiştirilemez."
                );
            }
        }

        LocalDateTime now = LocalDateTime.now();

        String oldStatus = request.getStatus();
        Integer oldStatusId = request.getStatusId();
        // İptal isteği reddedildiğinde önceki duruma dön
        if ("CANCELLATION_REJECTED".equals(newStatus)) {

            requireRole(modifier, "OPERATION");

            if (getStatusId(oldStatus) != 7) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Bu talep iptal onayı beklemiyor."
                );
            }

            if (notes == null || notes.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "İptal ret gerekçesi zorunludur."
                );
            }

            RequestStatusHistory cancellationHistory =
                    historyRepository
                            .findByRequest_IdOrderByChangedAtDesc(requestId)
                            .stream()
                            .filter(h -> Integer.valueOf(7)
                                    .equals(h.getNewStatusId()))
                            .findFirst()
                            .orElseThrow(() ->
                                    new ResponseStatusException(
                                            HttpStatus.CONFLICT,
                                            "İptal geçmişi bulunamadı."
                                    )
                            );

            newStatus = cancellationHistory.getOldStatus();

            if (newStatus == null ||
                    !Set.of(1, 2, 3).contains(getStatusId(newStatus))) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Önceki talep durumu geçersiz."
                );
            }
        }
        Integer newStatusId = getStatusId(newStatus);

        // Talep durumunu güncelle
        request.setStatus(newStatus);
        request.setStatusId(newStatusId);
        request.setUpdatedAt(now);
        request.setUpdatedDate(now);

        Request updatedRequest =
                requestRepository.save(request);

        // Durum geçmişini kaydet
        RequestStatusHistory history =
                new RequestStatusHistory();

        history.setRequest(updatedRequest);

        history.setOldStatus(oldStatus);
        history.setOldStatusId(oldStatusId);

        history.setNewStatus(newStatus);
        history.setNewStatusId(newStatusId);

        history.setChangedBy(modifier);
        history.setNotes(notes);
        history.setChangedAt(now);

        historyRepository.save(history);

        // Denetim kaydı
        ActivityLog log = new ActivityLog();

        log.setUser(modifier);
        log.setAction("UPDATE_STATUS");
        log.setActionType("UPDATE_STATUS");
        log.setEntityName("Request");
        log.setEntityId(updatedRequest.getId());
        log.setDetails(
                "Talep durumu değiştirildi. "
                        + oldStatus
                        + " -> "
                        + newStatus
        );
        log.setTimestamp(now);

        logRepository.save(log);

        return updatedRequest;
    }

    @Override
    @Transactional
    public Request assignRequest(
            Integer requestId,
            Integer assignToUserId,
            String actionUsername) {

        Request request = requestRepository.findById(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Talep bulunamadı."));

        User assignToUser =
                userRepository.findById(assignToUserId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Atanacak operasyon yetkilisi bulunamadı."
                                ));

        User actionUser =
                userRepository.findByUsernameIgnoreCase(actionUsername)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "İşlemi yapan kullanıcı bulunamadı."
                                ));

        requireRole(actionUser, "OPERATION");

        LocalDateTime now = LocalDateTime.now();

        // Talebi kullanıcıya ata
        request.setAssignedTo(assignToUser);
        request.setUpdatedAt(now);
        request.setUpdatedDate(now);

        Request updatedRequest =
                requestRepository.save(request);

        // Denetim kaydı
        ActivityLog log = new ActivityLog();

        log.setUser(actionUser);
        log.setAction("ASSIGN");
        log.setActionType("ASSIGN");
        log.setEntityName("Request");
        log.setEntityId(updatedRequest.getId());
        log.setDetails(
                "Talep şu kullanıcıya atandı: "
                        + assignToUser.getUsername()
        );
        log.setTimestamp(now);

        logRepository.save(log);

        return updatedRequest;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Request> getAllRequests() {
        return requestRepository.findAllWithDetails();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Request> getMyRequests(String username) {
        return requestRepository
                .findByCreatedBy_UsernameIgnoreCaseOrderByCreatedAtDesc(
                        username
                );
    }

    @Override
    @Transactional(readOnly = true)
    public Request getRequestById(Integer requestId) {
        return requestRepository.findByIdWithDetails(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Talep bulunamadı."));
    }

    @Override
    public List<Request> getRequestsByStatus(
            String status) {

        return requestRepository.findByStatus(status);
    }

    @Override
    public List<Request> getRequestsByAssignedUser(
            Integer userId) {

        return requestRepository.findByAssignedTo_Id(userId);
    }
    @Override
    @Transactional(readOnly = true)
    public List<RequestStatusHistory> getRequestHistory(Integer requestId) {

        if (!requestRepository.existsById(requestId)) {
            throw new RuntimeException("Talep bulunamadı.");
        }

        return historyRepository
                .findByRequest_IdOrderByChangedAtDesc(requestId);
    }
    private Integer getStatusId(String status) {
        if (status == null || status.isBlank()) {
            throw new RuntimeException(
                    "Talep durumu boş bırakılamaz."
            );
        }

        if (status.equalsIgnoreCase("Beklemede")
                || status.equalsIgnoreCase("Pending")) {
            return 1;
        }

        if (status.equalsIgnoreCase("İnceleniyor")
                || status.equalsIgnoreCase("In Review")) {
            return 2;
        }

        if (status.equalsIgnoreCase("Eksik Bilgi")
                || status.equalsIgnoreCase("Missing Info")) {
            return 3;
        }

        if (status.equalsIgnoreCase("Tamamlandı")
                || status.equalsIgnoreCase("Completed")) {
            return 4;
        }

        if (status.equalsIgnoreCase("Reddedildi")
                || status.equalsIgnoreCase("Rejected")) {
            return 5;
        }

        if (status.equalsIgnoreCase("İptal Edildi")
                || status.equalsIgnoreCase("Canceled")) {
            return 6;
        }

        if (status.equalsIgnoreCase("İptal Onayı Bekliyor")
                || status.equalsIgnoreCase("Cancellation Pending")) {
            return 7;
        }

        throw new RuntimeException(
                "Geçersiz talep durumu: " + status
        );
    }

    private void requireRole(User user, String requiredRole) {
        String roleName = user.getRole() == null
                ? ""
                : user.getRole().getRoleName();

        if (!requiredRole.equalsIgnoreCase(roleName)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bu işlem için " + requiredRole + " rolü gereklidir."
            );
        }
    }

    private String normalizeWorkflowType(String workflowType) {
        String normalized = workflowType == null
                ? OPERATION_REVIEW
                : workflowType.trim().toUpperCase(Locale.ROOT);

        if (!ALLOWED_WORKFLOWS.contains(normalized)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Geçersiz talep iş akışı: " + workflowType
            );
        }

        return normalized;
    }

    private void validateProcessData(
            Request request,
            String workflowType) {

        if (request.getCustomer() == null ||
                request.getCustomer().getCustomerId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "İşlem için müşteri seçilmelidir."
            );
        }

        if (request.getRequestType() == null ||
                request.getRequestType().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "İşlem türü boş bırakılamaz."
            );
        }

        if (AGENT_ACTION.equals(workflowType)) {
            if (!Integer.valueOf(4).equals(request.getRequestTypeId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Bu akış yalnızca şifre blokesi işlemi için kullanılabilir."
                );
            }

            if (!Boolean.TRUE.equals(request.getVerificationCompleted())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Kimlik ve SMS doğrulaması tamamlanmadan bloke kaldırılamaz."
                );
            }

            return;
        }

        if (!Integer.valueOf(2).equals(request.getRequestTypeId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Operasyon akışı yalnızca kredi ön başvurusu için kullanılabilir."
            );
        }

        boolean invalidCreditData =
                request.getCreditType() == null ||
                        request.getCreditType().isBlank() ||
                        request.getRequestedAmount() == null ||
                        request.getRequestedAmount().signum() <= 0 ||
                        request.getTermMonths() == null ||
                        request.getTermMonths() <= 0 ||
                        request.getMonthlyIncome() == null ||
                        request.getMonthlyIncome().signum() <= 0 ||
                        request.getEmploymentStatus() == null ||
                        request.getEmploymentStatus().isBlank() ||
                        !Boolean.TRUE.equals(request.getCustomerConsent());

        if (invalidCreditData) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Kredi ön başvurusu bilgileri ve müşteri onayı eksiksiz olmalıdır."
            );
        }
    }
}