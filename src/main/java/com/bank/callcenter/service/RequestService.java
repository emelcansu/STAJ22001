package com.bank.callcenter.service;

import com.bank.callcenter.entity.Request;
import com.bank.callcenter.entity.RequestStatusHistory;

import java.util.List;

public interface RequestService {

    Request createRequest(
            Request request,
            String creatorUsername
    );

    Request updateRequestStatus(
            Integer requestId,
            String newStatus,
            String changedByUsername,
            String notes
    );

    Request assignRequest(
            Integer requestId,
            Integer assignToUserId,
            String actionUsername
    );

    List<Request> getAllRequests();

    List<Request> getMyRequests(String username);

    Request getRequestById(Integer requestId);

    List<Request> getRequestsByStatus(String status);

    List<Request> getRequestsByAssignedUser(Integer userId);

    List<RequestStatusHistory> getRequestHistory(Integer requestId);
}