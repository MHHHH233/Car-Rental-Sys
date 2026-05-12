package com.bouzicars.controller;

import com.bouzicars.dao.VoitureDao;
import com.bouzicars.dao.impl.VoitureDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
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
import java.util.List;

@WebServlet("/api/admin/cars/upload-image")
@MultipartConfig(
    fileSizeThreshold = 1024 * 1024,
    maxFileSize      = 1024 * 1024 * 5,
    maxRequestSize   = 1024 * 1024 * 10
)
public class AdminCarImageController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AdminCarImageController.class);
    private VoitureDao voitureDao;
    private FileStorageService fileStorageService;

    @Override
    public void init() {
        this.voitureDao = new VoitureDaoImpl();
        this.fileStorageService = new FileStorageService();
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {

        String carIdStr = req.getParameter("carId");
        if (carIdStr == null || carIdStr.isEmpty()) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("carId parameter is required")));
            return;
        }

        int carId;
        try {
            carId = Integer.parseInt(carIdStr);
        } catch (NumberFormatException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("carId must be a valid integer")));
            return;
        }

        Part imagePart = req.getPart("image");
        if (imagePart == null || imagePart.getSize() == 0) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("No image file provided")));
            return;
        }

        String mimeType = imagePart.getContentType();
        if (mimeType == null || (!mimeType.equals("image/jpeg") && !mimeType.equals("image/png"))) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("Only JPG and PNG images are allowed")));
            return;
        }

        try {
            String storedFileName = fileStorageService.storeFile(imagePart);
            boolean updated = voitureDao.updateImagePath(carId, storedFileName);
            if (!updated) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("Car not found with id: " + carId)));
                return;
            }
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                ApiResponse.success("Image uploaded successfully", storedFileName));
        } catch (Exception e) {
            logger.error("Error uploading car image for carId={}: {}", carId, e.getMessage());
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Upload failed", List.of(e.getMessage())));
        }
    }
}
