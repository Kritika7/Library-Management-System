package com.library.dto.response;

import com.library.enums.MemberStatus;

import java.time.LocalDateTime;

public record MemberResponse(
        Long id,
        String name,
        String email,
        MemberStatus status,
        LocalDateTime createdAt
) {
}
