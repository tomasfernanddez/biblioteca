import { MemberId } from "@/shared/domain/identifiers";
import { MemberRepository } from "../../domain/repositories/member.repository";
import { Member } from "../../domain/entities/member";

export class InMemoryMemberRepository implements MemberRepository {
  private readonly members = new Map<MemberId, Member>();

  async findMemberById(id: MemberId): Promise<Member | null> {
    const member = this.members.get(id) ?? null;
    return member;
  }

  async findMemberByName(name: string): Promise<Member | null> {
    for (const member of this.members.values()) {
      if (member.name === name) {
        return member;
      }
    }
    return null;
  }

  async saveMember(member: Member): Promise<void> {
    this.members.set(member.id, member);
  }
}
