package com.bouzicars.dao;

import com.bouzicars.entity.Review;
import java.util.List;

public interface ReviewDao {
    Review save(Review review);
    List<Review> findVisibleReviews();
    List<Review> findAll();
    boolean updateVisibility(int id, boolean shows);
    boolean delete(int id);
}
