package com.bank.callcenter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "Documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "DocumentID")
    private Integer documentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "RequestID", nullable = false)
    private Request request;

    @Column(name = "DocumentName", nullable = false, length = 255)
    private String documentName;

    @Column(name = "FilePath", nullable = false, length = 500)
    private String filePath;

    @Column(name = "UploadedAt", updatable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();
}