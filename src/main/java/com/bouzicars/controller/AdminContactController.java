package com.bouzicars.controller;

import com.bouzicars.dao.ContactDao;
import com.bouzicars.dao.impl.ContactDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Contact;
import com.bouzicars.util.JsonUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;

@WebServlet(name = "AdminContactController", urlPatterns = {"/api/admin/contacts", "/api/admin/contacts/*"})
public class AdminContactController extends HttpServlet {
    private static final Logger logger = LoggerFactory.getLogger(AdminContactController.class);
    private ContactDao contactDao;

    @Override
    public void init() {
        this.contactDao = new ContactDaoImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            List<Contact> contacts = contactDao.findAll();
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                ApiResponse.success("Contacts fetched successfully", contacts));
        } catch (Exception e) {
            logger.error("Error fetching contacts", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int id = Integer.parseInt(pathInfo.substring(1));
            boolean success = contactDao.delete(id);
            if (success) {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_OK,
                    ApiResponse.success("Contact deleted successfully", null));
            } else {
                JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_NOT_FOUND,
                    ApiErrorResponse.error("Not Found", List.of("Contact not found.")));
            }
        } catch (NumberFormatException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Bad Request", List.of("Invalid ID.")));
        } catch (Exception e) {
            logger.error("Error deleting contact", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
