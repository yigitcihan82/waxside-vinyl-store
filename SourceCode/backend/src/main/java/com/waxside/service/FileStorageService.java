package com.waxside.service;

import com.waxside.exception.FileStorageException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

/** Saves uploaded album covers to the local "uploads" folder (served at /uploads/**). */
@Service
public class FileStorageService {

    private static final Map<String, String> ALLOWED = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp");

    private final Path root;

    public FileStorageService(@Value("${app.upload.dir}") String uploadDir) {
        this.root = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new FileStorageException("Could not create upload folder " + root, e);
        }
    }

    public String storeCover(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileStorageException("Please choose an image file");
        }
        String ext = ALLOWED.get(file.getContentType());
        if (ext == null) {
            throw new FileStorageException("Only JPG, PNG or WEBP images are allowed");
        }
        // Random name: never trust the client file name (path traversal, collisions).
        String fileName = "cover-" + UUID.randomUUID() + ext;
        Path target = root.resolve(fileName).normalize();
        if (!target.startsWith(root)) {
            throw new FileStorageException("Invalid file path");
        }
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new FileStorageException("Could not save the image", e);
        }
        return "/uploads/" + fileName;
    }

    public Path getRoot() {
        return root;
    }
}
