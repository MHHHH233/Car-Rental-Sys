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
        Part insideImagePart = req.getPart("inside_image");
        Part insuranceImagePart = req.getPart("insurance_image");
        Part rcBookImagePart = req.getPart("rc_book_image");

        boolean anyProvided = (imagePart != null && imagePart.getSize() > 0)
            || (insideImagePart != null && insideImagePart.getSize() > 0)
            || (insuranceImagePart != null && insuranceImagePart.getSize() > 0)
            || (rcBookImagePart != null && rcBookImagePart.getSize() > 0);

        if (!anyProvided) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("No image file provided")));
            return;
        }

        try {
            boolean updatedAny = false;
            if (imagePart != null && imagePart.getSize() > 0) {
                String mime = imagePart.getContentType();
                if (mime != null && (mime.equals("image/jpeg") || mime.equals("image/png"))) {
                    updatedAny = voitureDao.updateImagePath(carId, fileStorageService.storeFile(imagePart)) || updatedAny;
                }
            }
            if (insideImagePart != null && insideImagePart.getSize() > 0) {
                String mime = insideImagePart.getContentType();
                if (mime != null && (mime.equals("image/jpeg") || mime.equals("image/png"))) {
                    updatedAny = voitureDao.updateInsideImagePath(carId, fileStorageService.storeFile(insideImagePart)) || updatedAny;
                }
            }
            if (insuranceImagePart != null && insuranceImagePart.getSize() > 0) {
                String mime = insuranceImagePart.getContentType();
                if (mime != null && (mime.equals("image/jpeg") || mime.equals("image/png"))) {
                    updatedAny = voitureDao.updateInsuranceImagePath(carId, fileStorageService.storeFile(insuranceImagePart)) || updatedAny;
                }
            }
            if (rcBookImagePart != null && rcBookImagePart.getSize() > 0) {
                String mime = rcBookImagePart.getContentType();
                if (mime != null && (mime.equals("image/jpeg") || mime.equals("image/png"))) {
                    updatedAny = voitureDao.updateRcBookImagePath(carId, fileStorageService.storeFile(rcBookImagePart)) || updatedAny;
                }
            }

            if (!updatedAny) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("Car not found with id: " + carId + " or invalid image types")));
                return;
            }
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                ApiResponse.success("Images uploaded successfully", null));
        } catch (Exception e) {
            logger.error("Error uploading car images for carId={}: {}", carId, e.getMessage());
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Upload failed", List.of(e.getMessage())));
        }
    }
}
