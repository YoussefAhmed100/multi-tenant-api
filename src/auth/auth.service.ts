import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/schemas/user.schema';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}



  async login(loginDto: LoginDto) {
    const { email, password, tenantId } = loginDto;

    const user: User | null = await this.usersService.validateUser(email, password, tenantId);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials or tenant');
    }

    const payload = { email: user.email, tenantId: user.tenantId };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }

async register(registerDto: CreateUserDto, tenantId: string): Promise<User> {
  const existingUser = await this.usersService.findByEmail(
    registerDto.email,
    tenantId
  );

  if (existingUser) {
    throw new UnauthorizedException('User already exists');
  }

  // إنشاء المستخدم
  return this.usersService.createUser(registerDto, tenantId);
}

  }

