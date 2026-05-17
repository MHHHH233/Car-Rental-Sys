package com.bouzicars.mapper;

import com.bouzicars.dto.UserDTO;
import com.bouzicars.entity.User;

/**
 * Maps internal User entities to safe UserDTO objects for API responses.
 * This is the single place that controls what user data is exposed publicly.
 */
public class UserMapper {

    public static UserDTO toDTO(User user) {
        if (user == null) return null;

        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setFullname(user.getFullname());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAvatarPath(user.getAvatarPath());
        dto.setRole(user.getRole() != null ? user.getRole().name() : null);
        dto.setVerified(user.isVerified());
        dto.setLoyaltyPoints(user.getLoyaltyPoints());
        dto.setCinRectoPath(user.getCinRectoPath());
        dto.setCinVersoPath(user.getCinVersoPath());
        dto.setPassportPath(user.getPassportPath());
        dto.setPermisPath(user.getPermisPath());
        // NOTE: password is intentionally NOT mapped
        return dto;
    }
}
