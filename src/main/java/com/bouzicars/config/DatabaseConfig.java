package com.bouzicars.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;

import java.sql.Connection;
import java.sql.SQLException;

public class DatabaseConfig {
    private static HikariDataSource dataSource;

    static {
        try {
            HikariConfig config = new HikariConfig();

            String jdbcUrl = PropertiesLoader.getProperty("db.url");
            config.setJdbcUrl(jdbcUrl);
            config.setDriverClassName(PropertiesLoader.getProperty("db.driver"));

            // Only set username and password if NOT using Windows Integrated Security.
            // When the URL contains integratedSecurity=true, credentials come from the OS.
            boolean isWindowsAuth = jdbcUrl != null && jdbcUrl.contains("integratedSecurity=true");
            if (!isWindowsAuth) {
                config.setUsername(PropertiesLoader.getProperty("db.user"));
                config.setPassword(PropertiesLoader.getProperty("db.password"));
            }

            config.setMaximumPoolSize(PropertiesLoader.getIntProperty("db.pool.size", 10));
            config.setConnectionTimeout(PropertiesLoader.getIntProperty("db.pool.timeout", 30000));

            // PreparedStatement caching for performance
            config.addDataSourceProperty("cachePrepStmts", "true");
            config.addDataSourceProperty("prepStmtCacheSize", "250");
            config.addDataSourceProperty("prepStmtCacheSqlLimit", "2048");

            dataSource = new HikariDataSource(config);
        } catch (Exception e) {
            throw new RuntimeException("Failed to initialize HikariCP connection pool", e);
        }
    }

    private DatabaseConfig() {}

    public static Connection getConnection() throws SQLException {
        return dataSource.getConnection();
    }

    public static void closePool() {
        if (dataSource != null && !dataSource.isClosed()) {
            dataSource.close();
        }
    }
}
