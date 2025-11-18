import { Controller, Get, Post, Body, Patch, Param, Delete, Req,Headers } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import type { Request } from 'express';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

 

  @Get()
  async findAll(@Req() req: Request) {
    const tenantId = (req as any).tenantId;
    return this.usersService.findAll(tenantId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const tenantId = (req as any).tenantId;
    return this.usersService.findOne(id, tenantId);
  }
  


  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Req() req: Request) {
    const tenantId = (req as any).tenantId;
    return this.usersService.update(id, updateUserDto, tenantId);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: Request) {
    const tenantId = (req as any).tenantId;
    return this.usersService.remove(id, tenantId);
  }
}
