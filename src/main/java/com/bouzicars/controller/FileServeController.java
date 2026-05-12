package com.bouzicars.controller;

import com.bouzicars.config.PropertiesLoader;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Serves uploaded files (documents, car images) stored outside the webapps folder.
 * Maps:  GET /api/uploads/{filename}  →  C:/bouzicars/uploads/{filename}
 */
@WebServlet("/api/uploads/*")
public class FileServeController extends HttpServlet {

    private Path uploadDir;

    @Override
    public void init() {
        String dir = PropertiesLoader.getProperty("upload.dir");
        if (dir == null || dir.isBlank()) {
            dir = System.getProperty("java.io.tmpdir") + File.separator + "bouzicars_uploads";
        }
        uploadDir = Paths.get(dir).toAbsolutePath().normalize();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        // Extract filename from path: /api/uploads/{filename}
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.sendError(HttpServletResponse.SC_BAD_REQUEST, "No filename specified.");
            return;
        }

        // Strip leading slash
        String fileName = pathInfo.substring(1);

        // Security: prevent path traversal (e.g. ../../etc/passwd)
        if (fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            resp.sendError(HttpServletResponse.SC_FORBIDDEN, "Invalid filename.");
            return;
        }

        Path filePath = uploadDir.resolve(fileName).normalize();

        // Make sure the resolved path is still inside the upload dir
        if (!filePath.startsWith(uploadDir)) {
            resp.sendError(HttpServletResponse.SC_FORBIDDEN, "Access denied.");
            return;
        }

        File file = filePath.toFile();
        if (!file.exists() || !file.isFile()) {
            resp.sendError(HttpServletResponse.SC_NOT_FOUND, "File not found: " + fileName);
            return;
        }

        // Detect MIME type
        String mimeType = Files.probeContentType(filePath);
        if (mimeType == null) {
            mimeType = "application/octet-stream";
        }

        // Allow cross-origin access so the React dev server can display images
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Cache-Control", "public, max-age=86400"); // Cache 24h
        resp.setContentType(mimeType);
        resp.setContentLengthLong(file.length());

        // Stream the file
        try (OutputStream out = resp.getOutputStream()) {
            Files.copy(filePath, out);
        }
    }

    /** Handle CORS pre-flight for browsers */
    @Override
    protected void doOptions(HttpServletRequest req, HttpServletResponse resp) {
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
        resp.setStatus(HttpServletResponse.SC_OK);
    }
}
