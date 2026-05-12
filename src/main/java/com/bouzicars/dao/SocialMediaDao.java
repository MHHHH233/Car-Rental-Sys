package com.bouzicars.dao;

import com.bouzicars.entity.SocialMedia;
import java.util.Optional;

public interface SocialMediaDao {
    Optional<SocialMedia> findFirst();
    boolean update(SocialMedia socialMedia);
    SocialMedia save(SocialMedia socialMedia);
}
