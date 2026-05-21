export type MemberStatus = 'ACTIVE' | 'INACTIVE';

export interface Member {
  id: number;
  name: string;
  email: string;
  status: MemberStatus;
  createdAt: string;
}

export interface MemberCreateRequest {
  name: string;
  email: string;
}

export interface MemberUpdateRequest {
  name: string;
  email: string;
  status: MemberStatus;
}
