package com.marriage.service;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@Slf4j
public class StorageService {

    @Value("${app.storage.provider:local}")
    private String storageProvider;

    @Value("${app.storage.s3.endpoint:}")
    private String s3Endpoint;

    @Value("${app.storage.s3.region:eu-west-3}")
    private String s3Region;

    @Value("${app.storage.s3.bucket:marriage-uploads}")
    private String s3Bucket;

    @Value("${app.storage.s3.access-key:}")
    private String s3AccessKey;

    @Value("${app.storage.s3.secret-key:}")
    private String s3SecretKey;

    @Value("${app.upload.dir:uploads}")
    private String localUploadDir;

    private S3Client s3Client;

    @PostConstruct
    public void init() {
        if ("s3".equals(storageProvider)) {
            try {
                var builder = S3Client.builder().region(Region.of(s3Region));
                if (!s3AccessKey.isEmpty() && !s3SecretKey.isEmpty()) {
                    builder.credentialsProvider(StaticCredentialsProvider.create(
                            AwsBasicCredentials.create(s3AccessKey, s3SecretKey)));
                }
                if (!s3Endpoint.isEmpty()) {
                    builder.endpointOverride(URI.create(s3Endpoint));
                }
                s3Client = builder.build();
                log.info("S3 storage initialized: bucket={}, region={}", s3Bucket, s3Region);
            } catch (Exception e) {
                log.error("S3 init failed, falling back to local storage", e);
                storageProvider = "local";
            }
        } else {
            try {
                Files.createDirectories(Path.of(localUploadDir));
            } catch (IOException e) {
                log.error("Cannot create upload dir", e);
            }
            log.info("Local storage initialized: dir={}", localUploadDir);
        }
    }

    public String upload(MultipartFile file, String prefix) {
        String filename = prefix + "_" + UUID.randomUUID() + "_" + file.getOriginalFilename();
        if ("s3".equals(storageProvider) && s3Client != null) {
            return uploadToS3(file, filename);
        }
        return uploadToLocal(file, filename);
    }

    public String uploadAudio(MultipartFile file, String prefix) {
        String filename = prefix + "_" + UUID.randomUUID() + ".webm";
        if ("s3".equals(storageProvider) && s3Client != null) {
            return uploadToS3(file, filename);
        }
        return uploadToLocal(file, filename);
    }

    private String uploadToS3(MultipartFile file, String filename) {
        try {
            PutObjectRequest req = PutObjectRequest.builder()
                    .bucket(s3Bucket)
                    .key(filename)
                    .contentType(file.getContentType())
                    .build();
            s3Client.putObject(req, RequestBody.fromBytes(file.getBytes()));
            String url = "/uploads/" + filename;
            log.info("S3 upload: {}", url);
            return url;
        } catch (IOException e) {
            log.error("S3 upload failed", e);
            throw new RuntimeException("Upload failed", e);
        }
    }

    private String uploadToLocal(MultipartFile file, String filename) {
        try {
            Path uploadPath = Paths.get(localUploadDir).toAbsolutePath().normalize();
            Files.createDirectories(uploadPath);
            Files.copy(file.getInputStream(), uploadPath.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            String url = "/uploads/" + filename;
            log.info("Local upload: {}", url);
            return url;
        } catch (IOException e) {
            log.error("Local upload failed", e);
            throw new RuntimeException("Upload failed", e);
        }
    }
}
