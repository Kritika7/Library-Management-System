package com.library.dto.request;

import com.library.enums.MemberStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record MemberUpdateRequest(
        @NotBlank(message = "Name is required")
        String name,

        @NotBlank @Email
        String email,

        @NotNull(message = "Status is required")
        MemberStatus status
) {
}
