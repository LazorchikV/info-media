import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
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
  listUsers(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.users.listUsers(page, limit);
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

  @Roles(Role.ADMIN)
  @Delete('admin/users/:id')
  removeUser(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.users.removeUser(id, user.id);
  }
}
