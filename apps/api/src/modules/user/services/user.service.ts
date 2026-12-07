import { Injectable } from '@nestjs/common';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { In, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { hashPassword } from 'src/utils/bcrypt';
import { TeamStatus } from 'src/modules/team/entities/team.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  create(createUserDto: CreateUserDto) {
    const user = this.userRepository.create(createUserDto);
    this.userRepository.save(user);
    return user;
  }

  findAll() {
    return this.userRepository.find({
      order: {
        id: 'ASC',
      },
      relations: {
        application: {
          status: true,
        },
        team: {
          leader: true,
          users: true,
        },
        participantDetails: true,
      },
    });
  }

  findEligibleForTeamCreation() {
    return this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.application', 'application')
      .leftJoinAndSelect('application.status', 'status')
      .leftJoinAndSelect('user.team', 'team')
      .leftJoinAndSelect('team.leader', 'leader')
      .leftJoinAndSelect('team.users', 'teamUser')
      .leftJoinAndSelect('user.participantDetails', 'participantDetails')
      .where('status.status = :status', { status: 'VALIDATED' })
      .andWhere(
        '(user.isFreeAgent = true OR team.status = :teamStatus)',
        { teamStatus: TeamStatus.INCOMPLETE },
      )
      .getMany();
  }

  private finalistsQuery() {
    return this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.application', 'application')
      .innerJoin('application.status', 'status')
      .innerJoin('user.team', 'team')
      .where('status.status = :status', { status: 'FINALIST' })
      .andWhere('team.status = :teamStatus', { teamStatus: TeamStatus.FINALIST })
      .orderBy('user.firstName', 'ASC')
      .addOrderBy('user.lastName', 'ASC');
  }

  findFinalists() {
    return this.finalistsQuery()
      .select(['user.id', 'user.firstName', 'user.lastName'])
      .getMany();
  }

  findFinalistsWithParticipantDetails() {
    return this.finalistsQuery()
      .leftJoin('user.participantDetails', 'participantDetails')
      .leftJoin('participantDetails.review', 'review')
      .select([
        'user.id',
        'user.firstName',
        'user.lastName',
        'user.email',
        'application.id',
        'participantDetails.id',
        'participantDetails.status',
        'participantDetails.completedSteps',
        'participantDetails.updatedAt',
        'review.id',
        'review.reviewerId',
      ])
      .getMany();
  }

  findNamesByIds(ids: number[]) {
    if (!ids.length) return Promise.resolve([] as User[]);
    return this.userRepository.find({
      select: { id: true, firstName: true, lastName: true },
      where: { id: In(ids) },
    });
  }

  setFreeAgent(id: number, isFreeAgent: boolean) {
    return this.userRepository.update({ id }, { isFreeAgent });
  }

  findOneById(id: number) {
    return this.userRepository.findOne({
      where: { id },
      relations: {
        application: {
          status: true,
        },
        team: {
          leader: true,
          users: true,
          reports: true,
          review: true,
        },
        participantDetails: true,
      },
    });
  }

  findOneByEmail(email: string) {
    return this.userRepository.findOne({
      where: { email },
      relations: {
        application: true,
        team: {
          leader: true,
          users: true,
        },
        participantDetails: true,
      }
    });
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    const { password } = updateUserDto;
    if (password) {
      updateUserDto.password = hashPassword(updateUserDto.password);
    }
    return this.userRepository.update({ id }, updateUserDto);
  }

  updateEmaiVerificationCode(id: number, verificationCode: string) {
    return this.userRepository.update({ id }, { verificationCode });
  }

  updateVerifiedStatus(id: number, verified: boolean) {
    return this.userRepository.update({ id }, { verified });
  }

  remove(id: number) {
    return this.userRepository.delete({ id });
  }
}
