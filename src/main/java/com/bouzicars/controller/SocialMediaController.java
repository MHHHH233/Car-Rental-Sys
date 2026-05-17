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

@WebServlet(name = "SocialMediaController", urlPatterns = {"/api/social-media"})
public class SocialMediaController extends HttpServlet {
    private static final Logger logger = LoggerFactory.getLogger(SocialMediaController.class);
    private SocialMediaDao socialMediaDao;

    @Override
    public void init() {
        this.socialMediaDao = new SocialMediaDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            Optional<SocialMedia> sm = socialMediaDao.findFirst();
            if (sm.isPresent()) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Social media links fetched", sm.get()));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("No social media links configured.")));
            }
        } catch (Exception e) {
            logger.error("Error fetching social media", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
