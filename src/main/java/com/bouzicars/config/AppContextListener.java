package com.bouzicars.config;

import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@WebListener
public class AppContextListener implements ServletContextListener {

    private static final Logger logger = LoggerFactory.getLogger(AppContextListener.class);

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        logger.info("BouziCars Application Starting up...");
        try {
            // Test database connection
            DatabaseConfig.getConnection().close();
            logger.info("Database connection pool initialized successfully.");
        } catch (Exception e) {
            logger.error("Failed to initialize database connection pool", e);
        }
    }

    @Override
    public void contextDestroyed(ServletContextEvent sce) {
        logger.info("BouziCars Application Shutting down...");
        DatabaseConfig.closePool();
        logger.info("Database connection pool closed successfully.");
    }
}
