import { Member } from "@/members/domain/entities/member";
import { MemberRepository } from "@/members/domain/repositories/member.repository";
import { ConflictError } from "@/shared/domain/domain.errors";
import { IdGenerator } from "@/shared/domain/id-generator";

export type MemberInput = Readonly<{
  name: string;
  membershipType: "standard" | "premium";
}>;
export class RegisterMemberUseCase {
  constructor(
    private readonly ids: IdGenerator,
    private readonly memberRepository: MemberRepository,
  ) {}

  async execute({ name, membershipType }: MemberInput): Promise<Member> {
    const member = Member.create({
      id: this.ids.nextMemberId(),
      name,
      membershipType,
    });
    const existingMember = await this.memberRepository.findMemberByName(name);
    if (existingMember) {
      throw new ConflictError("Member with this name already exists");
    }
    await this.memberRepository.saveMember(member);

    return member;
  }
}
