package com.library.service;

import com.library.dto.request.MemberCreateRequest;
import com.library.dto.request.MemberUpdateRequest;
import com.library.dto.response.MemberResponse;
import com.library.entity.Member;
import com.library.enums.MemberStatus;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.mapper.MemberMapper;
import com.library.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final MemberMapper memberMapper;

    @Transactional
    public MemberResponse create(MemberCreateRequest request) {
        String email = request.email().trim().toLowerCase();
        if (memberRepository.existsByEmail(email)) {
            throw new BusinessRuleException("Email already exists");
        }
        return memberMapper.toResponse(memberRepository.save(memberMapper.toEntity(request)));
    }

    @Transactional
    public MemberResponse update(Long id, MemberUpdateRequest request) {
        Member member = findMember(id);
        String email = request.email().trim().toLowerCase();
        memberRepository.findByEmail(email)
                .filter(m -> !m.getId().equals(id))
                .ifPresent(m -> {
                    throw new BusinessRuleException("Email already exists");
                });
        memberMapper.updateEntity(member, request);
        return memberMapper.toResponse(memberRepository.save(member));
    }

    @Transactional
    public MemberResponse deactivate(Long id) {
        Member member = findMember(id);
        member.setStatus(MemberStatus.INACTIVE);
        return memberMapper.toResponse(memberRepository.save(member));
    }

    @Transactional(readOnly = true)
    public MemberResponse getById(Long id) {
        return memberMapper.toResponse(findMember(id));
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> listAll() {
        return memberRepository.findAll().stream()
                .map(memberMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> listActive() {
        return memberRepository.findByStatus(MemberStatus.ACTIVE).stream()
                .map(memberMapper::toResponse)
                .toList();
    }

    public Member findMember(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));
    }
}
