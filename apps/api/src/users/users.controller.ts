import { Body, Controller, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(@Inject(UsersService) private readonly users: UsersService) {}

  @Patch('users/me')
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.users.updateMe(user.id, dto);
  }

  @Roles(Role.ADMIN)
  @Get('admin/users')
  listUsers() {
    return this.users.listUsers();
  }

  @Roles(Role.ADMIN)
  @Post('admin/users')
  createUser(@Body() dto: CreateUserDto) {
    return this.users.createUser(dto);
  }

  @Roles(Role.ADMIN)
  @Patch('admin/users/:id')
  updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.users.updateUser(id, dto);
  }
}
