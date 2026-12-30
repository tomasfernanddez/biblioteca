import { MemberId } from "@/shared/domain/identifiers";
import { Member } from "../entities/member";

export interface MemberRepository {
  findMemberById(id: MemberId): Promise<Member | null>;
  findMemberByName(name: string): Promise<Member | null>;
  saveMember(member: Member): Promise<void>;
}
