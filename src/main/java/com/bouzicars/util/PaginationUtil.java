package com.bouzicars.util;

/**
 * Simple pagination utility to compute SQL OFFSET and LIMIT values.
 * Usage: attach to any DAO query with ORDER BY + OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
 */
public class PaginationUtil {

    public static final int DEFAULT_PAGE_SIZE = 10;
    public static final int MAX_PAGE_SIZE = 100;

    private final int page;
    private final int size;

    /**
     * @param page 1-indexed page number from the request param
     * @param size requested page size from the request param
     */
    public PaginationUtil(int page, int size) {
        this.page = Math.max(1, page);
        this.size = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
    }

    /** SQL OFFSET = (page - 1) * size */
    public int getOffset() {
        return (page - 1) * size;
    }

    /** SQL FETCH NEXT = size */
    public int getLimit() {
        return size;
    }

    public int getPage() { return page; }
    public int getSize() { return size; }

    /**
     * Build from HTTP request parameters with safe defaults.
     */
    public static PaginationUtil fromParams(String pageParam, String sizeParam) {
        int page = parseIntSafe(pageParam, 1);
        int size = parseIntSafe(sizeParam, DEFAULT_PAGE_SIZE);
        return new PaginationUtil(page, size);
    }

    private static int parseIntSafe(String value, int defaultValue) {
        if (value == null || value.trim().isEmpty()) return defaultValue;
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }
}
