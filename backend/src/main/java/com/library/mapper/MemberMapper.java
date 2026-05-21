package com.library.mapper;

import com.library.dto.request.MemberCreateRequest;
import com.library.dto.request.MemberUpdateRequest;
import com.library.dto.response.MemberResponse;
import com.library.entity.Member;
import com.library.enums.MemberStatus;
import org.springframework.stereotype.Component;

@Component
public class MemberMapper {

    public Member toEntity(MemberCreateRequest request) {
        return Member.builder()
                .name(request.name().trim())
                .email(request.email().trim().toLowerCase())
                .status(MemberStatus.ACTIVE)
                .build();
    }

    public void updateEntity(Member member, MemberUpdateRequest request) {
        member.setName(request.name().trim());
        member.setEmail(request.email().trim().toLowerCase());
        member.setStatus(request.status());
    }

    public MemberResponse toResponse(Member member) {
        return new MemberResponse(
                member.getId(),
                member.getName(),
                member.getEmail(),
                member.getStatus(),
                member.getCreatedAt());
    }
}
