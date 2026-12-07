import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  NotFoundException,
  Put,
  Req,
  UseGuards,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { TeamService } from '../services/team.service';
import { CreateTeamDto } from '../dto/create-team.dto';
import { CreateTeamAdminDto } from '../dto/create-team-admin.dto';
import { UpdateTeamDto } from '../dto/update-team.dto';
import { SerializedUser } from 'src/modules/user/entities/serialized-user';
import { RemoveUserDto } from '../dto/remove-user.dto';
import { ChangeLeaderDto } from '../dto/change-leader.dto';
import { AuthGuard } from 'src/modules/auth/guards/auth.guard';
import { AdminGuard } from 'src/modules/auth/guards/admin.guard';
import { TeamReportService } from '../services/team-report.service';
import { UpdateIntermediateReportDto } from '../dto/update-intermediate-reports.dto';
import { GetReportUploadUrlDto } from '../dto/get-report-upload-url.dto';
import { UserGuard } from 'src/modules/auth/guards/user.guard';
import { NationalReportKind, TeamReportType, nationalReportTypes } from '../entities/team-report.entity';
import { UpdateFinalReportRankingDto } from '../dto/update-final-report-ranking.dto';

@Controller('mtym-api/teams')
export class TeamController {
  constructor(
    private readonly teamService: TeamService,
    private readonly teamReportService: TeamReportService,
  ) {}

  @UseGuards(AuthGuard)
  @Post()
  async create(@Req() request: Request, @Body() createTeamDto: CreateTeamDto) {
    const userId = request['user'].id;
    const team = await this.teamService.create(createTeamDto, userId);

    return {
      ...team,
      leader: team?.leader ? new SerializedUser(team?.leader) : team?.leader,
      users: team?.users?.map((user) => new SerializedUser(user)),
    };
  }

  @UseGuards(AdminGuard)
  @Post('admin')
  async createAsAdmin(
    @Req() request: Request,
    @Body() createTeamAdminDto: CreateTeamAdminDto,
  ) {
    const team = await this.teamService.createAsAdmin(
      createTeamAdminDto,
      request['user'],
    );

    return {
      ...team,
      leader: team?.leader ? new SerializedUser(team?.leader) : team?.leader,
      users: team?.users?.map((user) => new SerializedUser(user)),
    };
  }

  @UseGuards(AuthGuard)
  @Get()
  async findAll() {
    const teams = await this.teamService.findAll();

    return teams.map((team) => {
      return {
        ...team,
        leader: team?.leader
          ? new SerializedUser(team?.leader)
          : team?.leader,
        users: team?.users?.map((user) => new SerializedUser(user)),
      };
    });
  }

  @UseGuards(AuthGuard)
  @Get('id/:id')
  async findOneById(@Param('id') id: string) {
    const team = await this.teamService.findOneById(+id);
    if (!team) {
      throw new NotFoundException();
    }

    return {
      ...team,
      leader: team?.leader ? new SerializedUser(team?.leader) : team?.leader,
      users: team?.users?.map((user) => new SerializedUser(user)),
    };
  }

  @UseGuards(AuthGuard)
  @Get('quadrigram/:quadrigram')
  async findOneByQuadrigram(@Param('quadrigram') quadrigram: string) {
    const team = await this.teamService.findOneByQuadrigram(quadrigram);
    if (team) return team;
    throw new NotFoundException();
  }

  @UseGuards(UserGuard)
  @Post(':id/intermediate-reports/:problemNumber/signed-url')
  getIntermediateReportUploadUrl(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('problemNumber', ParseIntPipe) problemNumber: number,
    @Body() body: GetReportUploadUrlDto,
  ) {
    return this.teamReportService.getReportUploadUrl(
      teamId,
      problemNumber,
      body.size,
      body.checksum,
      request['user'].id,
      TeamReportType.INTERMEDIATE,
    );
  }

  @UseGuards(UserGuard)
  @Put(':id/intermediate-reports/:problemNumber')
  updateIntermediateReport(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('problemNumber', ParseIntPipe) problemNumber: number,
    @Body() updateIntermediateReportDto: UpdateIntermediateReportDto,
  ) {
    return this.teamReportService.upsertReport(
      teamId,
      problemNumber,
      updateIntermediateReportDto.fileUrl,
      request['user'].id,
      TeamReportType.INTERMEDIATE,
    );
  }

  @UseGuards(UserGuard)
  @Post(':id/final-reports/:problemNumber/signed-url')
  getFinalReportUploadUrl(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('problemNumber', ParseIntPipe) problemNumber: number,
    @Body() body: GetReportUploadUrlDto,
  ) {
    return this.teamReportService.getReportUploadUrl(
      teamId,
      problemNumber,
      body.size,
      body.checksum,
      request['user'].id,
      TeamReportType.FINAL,
    );
  }

  @UseGuards(UserGuard)
  @Put(':id/final-reports/:problemNumber')
  updateFinalReport(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('problemNumber', ParseIntPipe) problemNumber: number,
    @Body() body: UpdateIntermediateReportDto,
  ) {
    return this.teamReportService.upsertReport(
      teamId,
      problemNumber,
      body.fileUrl,
      request['user'].id,
      TeamReportType.FINAL,
    );
  }

  @UseGuards(UserGuard)
  @Post(':id/presentation/:problemNumber/signed-url')
  getPresentationUploadUrl(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('problemNumber', ParseIntPipe) problemNumber: number,
    @Body() body: GetReportUploadUrlDto,
  ) {
    return this.teamReportService.getReportUploadUrl(
      teamId,
      problemNumber,
      body.size,
      body.checksum,
      request['user'].id,
      TeamReportType.PRESENTATION,
    );
  }

  @UseGuards(UserGuard)
  @Put(':id/presentation/:problemNumber')
  updatePresentation(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('problemNumber', ParseIntPipe) problemNumber: number,
    @Body() updateIntermediateReportDto: UpdateIntermediateReportDto,
  ) {
    return this.teamReportService.upsertReport(
      teamId,
      problemNumber,
      updateIntermediateReportDto.fileUrl,
      request['user'].id,
      TeamReportType.PRESENTATION,
    );
  }

  @UseGuards(UserGuard)
  @Post(':id/national-reports/:kind/:slot/signed-url')
  getNationalReportUploadUrl(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('kind') kind: string,
    @Param('slot', ParseIntPipe) slot: number,
    @Body() body: GetReportUploadUrlDto,
  ) {
    return this.teamReportService.getReportUploadUrl(
      teamId,
      slot,
      body.size,
      body.checksum,
      request['user'].id,
      this.parseNationalReportKind(kind),
    );
  }

  @UseGuards(UserGuard)
  @Put(':id/national-reports/:kind/:slot')
  updateNationalReport(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Param('kind') kind: string,
    @Param('slot', ParseIntPipe) slot: number,
    @Body() body: UpdateIntermediateReportDto,
  ) {
    return this.teamReportService.upsertReport(
      teamId,
      slot,
      body.fileUrl,
      request['user'].id,
      this.parseNationalReportKind(kind),
    );
  }

  private parseNationalReportKind(kind: string): TeamReportType {
    const config = nationalReportTypes[kind as NationalReportKind];
    if (!config) {
      throw new BadRequestException('Invalid report kind');
    }
    return config.type;
  }

  @UseGuards(UserGuard)
  @Put(':id/final-report-ranking')
  updateFinalReportRanking(
    @Req() request: Request,
    @Param('id', ParseIntPipe) teamId: number,
    @Body() body: UpdateFinalReportRankingDto,
  ) {
    return this.teamReportService.updateFinalReportRanking(
      teamId,
      request['user'].id,
      body.ranking,
    );
  }

  @UseGuards(AuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateTeamDto: UpdateTeamDto) {
    console.log('update team object', updateTeamDto)
    const update = await this.teamService.update(+id, updateTeamDto);

    return {
      id: id,
      update: update,
      statusCode: 200,
    };
  }

  @UseGuards(AuthGuard)
  @Put('join/:teamId')
  async addUser(@Req() request: Request, @Param('teamId') teamId: string) {
    const userId = request['user'].id;
    await this.teamService.addUser(+teamId, +userId, request['user']);

    return {
      id: teamId,
      statusCode: 200,
    };
  }

  @UseGuards(AuthGuard)
  @Put('unjoin/:teamId')
  async removeUser(
    @Req() request: Request,
    @Param('teamId') teamId: string,
    @Body() removeUserDto: RemoveUserDto,
  ) {
    const userId = removeUserDto?.userId ?? request['user'].id;
    await this.teamService.removeUser(+teamId, +userId, request['user']);

    return {
      id: teamId,
      statusCode: 200,
    };
  }

  @UseGuards(AdminGuard)
  @Get('history/user/:userId')
  async getUserTeamHistory(@Param('userId') userId: string) {
    return this.teamService.getUserTeamHistory(+userId);
  }

  @UseGuards(AdminGuard)
  @Put('free-agent/:userId')
  async markFreeAgent(
    @Req() request: Request,
    @Param('userId') userId: string,
  ) {
    const { leaderChanged, newLeaderId } = await this.teamService.markFreeAgent(
      +userId,
      request['user'],
    );

    return {
      id: userId,
      statusCode: 200,
      leaderChanged,
      newLeaderId,
    };
  }

  @UseGuards(AuthGuard)
  @Put('change-leader/:teamId')
  async changeLeader(
    @Param('teamId') teamId: string,
    @Body() changeLeaderDto: ChangeLeaderDto,
  ) {
    const newLeaderId = changeLeaderDto.newLeaderId;
    await this.teamService.changeLeader(+teamId, +newLeaderId);

    return {
      id: teamId,
      statusCode: 200,
    };
  }

  @UseGuards(AdminGuard)
  @Put('admin/change-leader/:teamId')
  async changeLeaderAsAdmin(
    @Param('teamId') teamId: string,
    @Body() changeLeaderDto: ChangeLeaderDto,
  ) {
    await this.teamService.changeLeader(+teamId, +changeLeaderDto.newLeaderId);

    return {
      id: teamId,
      statusCode: 200,
    };
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.teamService.delete(+id);
  }
}
