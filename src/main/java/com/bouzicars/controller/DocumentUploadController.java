package com.bouzicars.controller;

import com.bouzicars.dao.DocumentDao;
import com.bouzicars.dao.impl.DocumentDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Document;
import com.bouzicars.service.FileStorageService;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.MultipartConfig;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Part;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@WebServlet("/api/upload/documents")
@MultipartConfig(
    fileSizeThreshold = 1024 * 1024 * 1, // 1 MB
    maxFileSize = 1024 * 1024 * 5,      // 5 MB per file
    maxRequestSize = 1024 * 1024 * 20   // 20 MB max total request size
)
public class DocumentUploadController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(DocumentUploadController.class);
    private FileStorageService fileStorageService;
    private DocumentDao documentDao;

    @Override
    public void init() {
        this.fileStorageService = new FileStorageService();
        this.documentDao = new DocumentDaoImpl();
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        Integer userId = (Integer) req.getAttribute("userId"); // From JwtFilter

        if (userId == null) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_UNAUTHORIZED, 
                ApiErrorResponse.error("Unauthorized", List.of("User ID is missing")));
            return;
        }

        List<Document> savedDocuments = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        for (Part part : req.getParts()) {
            if (part.getName().equals("document") && part.getSize() > 0) {
                try {
                    String documentType = req.getParameter("documentType");
                    if (documentType == null || documentType.isEmpty()) {
                        throw new IllegalArgumentException("documentType parameter is missing.");
                    }

                    String storedFileName = fileStorageService.storeFile(part);

                    Document doc = new Document();
                    doc.setUserId(userId);
                    
                    String resIdStr = req.getParameter("reservationId");
                    if (resIdStr != null && !resIdStr.isEmpty()) {
                        doc.setReservationId(Integer.parseInt(resIdStr));
                    }

                    doc.setDocumentType(documentType);
                    doc.setFilePath(storedFileName);
                    doc.setOriginalFilename(getFileName(part));
                    doc.setFileSize(part.getSize());
                    doc.setVerified(false);

                    Document savedDoc = documentDao.save(doc);
                    savedDocuments.add(savedDoc);

                } catch (Exception e) {
                    logger.error("Error uploading document: ", e);
                    errors.add("Failed to process file: " + getFileName(part) + " - " + e.getMessage());
                }
            }
        }

        if (savedDocuments.isEmpty()) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST, 
                ApiErrorResponse.error("Upload failed", errors));
        } else {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED, 
                ApiResponse.success("Documents uploaded successfully", savedDocuments));
        }
    }

    private String getFileName(Part part) {
        for (String content : part.getHeader("content-disposition").split(";")) {
            if (content.trim().startsWith("filename")) {
                return content.substring(content.indexOf('=') + 1).trim().replace("\"", "");
            }
        }
        return "unknown";
    }
}
