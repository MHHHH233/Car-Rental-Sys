package com.bouzicars.controller;

import com.bouzicars.dao.ContactDao;
import com.bouzicars.dao.impl.ContactDaoImpl;
import com.bouzicars.dto.ApiErrorResponse;
import com.bouzicars.dto.ApiResponse;
import com.bouzicars.entity.Contact;
import com.bouzicars.util.JsonUtil;
import com.bouzicars.validator.UserValidator;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@WebServlet("/api/contact")
public class ContactController extends HttpServlet {

    private static final Logger logger = LoggerFactory.getLogger(ContactController.class);
    private ContactDao contactDao;

    @Override
    public void init() {
        this.contactDao = new ContactDaoImpl();
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String body = req.getReader().lines().collect(Collectors.joining(System.lineSeparator()));
            Contact contact = JsonUtil.fromJson(body, Contact.class);

            // Validate required fields
            if (contact.getName() == null || contact.getName().trim().isEmpty()) {
                throw new IllegalArgumentException("Name is required.");
            }
            if (contact.getEmail() == null || contact.getEmail().trim().isEmpty()) {
                throw new IllegalArgumentException("Email is required.");
            }
            if (contact.getMessage() == null || contact.getMessage().trim().isEmpty()) {
                throw new IllegalArgumentException("Message is required.");
            }

            // Sanitize inputs to prevent XSS
            contact.setName(UserValidator.sanitize(contact.getName()));
            contact.setMessage(UserValidator.sanitize(contact.getMessage()));

            Contact saved = contactDao.save(contact);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_CREATED,
                ApiResponse.success("Your message has been received. We will get back to you soon.", saved));

        } catch (IllegalArgumentException e) {
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_BAD_REQUEST,
                ApiErrorResponse.error("Validation Failed", List.of(e.getMessage())));
        } catch (Exception e) {
            logger.error("Error saving contact message", e);
            JsonUtil.sendJsonResponse(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ApiErrorResponse.error("Internal Server Error", List.of("An unexpected error occurred.")));
        }
    }
}
