package com.bouzicars.controller;

import com.bouzicars.dao.SocialMediaDao;
import com.bouzicars.dao.impl.SocialMediaDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.SocialMedia;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@WebServlet(name = "AdminSocialMediaController", urlPatterns = {"/api/admin/social-media"})
public class AdminSocialMediaController extends HttpServlet {
    private static final Logger logger = LoggerFactory.getLogger(AdminSocialMediaController.class);
    private SocialMediaDao socialMediaDao;

    @Override
    public void init() {
        this.socialMediaDao = new SocialMediaDaoImpl();
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String body = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            SocialMedia sm = JsonUtil.fromJson(body, SocialMedia.class);

            Optional<SocialMedia> existing = socialMediaDao.findFirst();
            if (existing.isPresent()) {
                sm.setId(existing.get().getId());
                boolean success = socialMediaDao.update(sm);
                if (success) {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                        ApiResponse.success("Social media links updated", sm));
                } else {
                    JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                        ApiErrorResponse.error("Update Failed", List.of("Failed to update database.")));
                }
            } else {
                SocialMedia saved = socialMediaDao.save(sm);
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED,
                    ApiResponse.success("Social media links created", saved));
            }
        } catch (Exception e) {
            logger.error("Error updating social media", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
