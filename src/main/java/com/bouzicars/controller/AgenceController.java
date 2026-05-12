package com.bouzicars.controller;

import com.bouzicars.dao.AgenceDao;
import com.bouzicars.dao.impl.AgenceDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;

@WebServlet(name = "AgenceController", urlPatterns = {"/api/agences"})
public class AgenceController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(AgenceController.class);
    private AgenceDao agenceDao;

    @Override
    public void init() {
        this.agenceDao = new AgenceDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK, 
                ApiResponse.success("Agencies fetched successfully", agenceDao.findAll()));
        } catch (Exception e) {
            logger.error("Error fetching agences", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
